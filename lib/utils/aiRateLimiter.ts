/**
 * aiRateLimiter.ts — application-level limiter + queue for the AI Tuning Assistant.
 *
 * Goal: keep us inside the free-tier provider quota by throttling how aggressively
 * we call out, rather than relying on the provider's 429 to police us.
 *
 * Behavior:
 * - Concurrency cap: only N requests in flight at once.
 * - Per-minute rate cap: at most M calls per rolling 60s window.
 * - FIFO queue: excess requests wait for a slot. Both caps share one queue.
 * - On provider 429: honor Retry-After and hold every grant until it elapses.
 *
 * Admission rule (single code path, see `canAdmit`): a request is granted a slot
 * only when a concurrency slot is free, the rolling window has room, and no
 * provider backoff is active. Otherwise it queues (or is rejected when the queue
 * is full). `requestsPerMinute` and `maxConcurrency` are therefore two gates in
 * series, not alternatives: throughput is min(concurrency, rate).
 *
 * Every grant takes exactly one slot and records exactly one window entry, and
 * `release()` gives back exactly one slot. Grants are tracked with a token so a
 * double release cannot corrupt the counters (see `release`).
 */

export interface AiRateLimiterOptions {
  /** Max simultaneous in-flight AI calls (default: 1) */
  maxConcurrency: number
  /** Max AI calls in a rolling 60s window (default: 6) */
  requestsPerMinute: number
  /** Max queued requests before rejecting (default: 20) */
  queueMax: number
}

/** Opaque handle identifying one granted concurrency slot. */
export type AiRateLimiterSlotToken = symbol

export interface AiRateLimiterPermit {
  /** false means the queue was full and the request was rejected. */
  proceed: boolean
  /** Advisory wait the caller should honor before issuing the AI call. */
  delayMs?: number
  /** Present only when `proceed` is true. Pass it back to `release()`. */
  slotToken?: AiRateLimiterSlotToken
}

const parseEnvInt = (value: string | undefined, fallback: number): number => {
  const parsed = parseInt(value || '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const DEFAULT_OPTIONS: AiRateLimiterOptions = {
  maxConcurrency: parseEnvInt(process.env.AI_MAX_CONCURRENCY, 1),
  requestsPerMinute: parseEnvInt(process.env.AI_REQUESTS_PER_MINUTE, 6),
  queueMax: parseEnvInt(process.env.AI_QUEUE_MAX, 20),
}

/** Hard cap on any provider-supplied backoff, regardless of what is passed in. */
const MAX_BACKOFF_MS = 60_000
const WINDOW_MS = 60_000
const PRUNE_INTERVAL_MS = 30_000
const DEFAULT_BACKOFF_MS = 2_000

type QueuedTask = {
  resolve: (value: AiRateLimiterPermit) => void
  reject: (reason: Error) => void
}

export class AiRateLimiter {
  private options: AiRateLimiterOptions
  private inFlight = 0
  /** Outstanding granted slots. `inFlight` === grants.size at all times. */
  private grants = new Set<AiRateLimiterSlotToken>()
  private queue: QueuedTask[] = []
  private window: number[] = []
  private retryUntil = 0
  private backoffTimer: ReturnType<typeof setTimeout> | null = null
  private cleanupInterval: ReturnType<typeof setInterval> | null = null

  constructor(options: Partial<AiRateLimiterOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.cleanupInterval = setInterval(() => this.pruneWindow(Date.now()), PRUNE_INTERVAL_MS)
  }

  dispose() {
    if (this.cleanupInterval) clearInterval(this.cleanupInterval)
    this.cleanupInterval = null
    if (this.backoffTimer) clearTimeout(this.backoffTimer)
    this.backoffTimer = null
    while (this.queue.length > 0) {
      const task = this.queue.shift()!
      task.reject(new Error('AI rate limiter disposed'))
    }
  }

  /**
   * Call before making an AI request. Resolves when a slot is available.
   *
   * `retryAfterMs` MUST be supplied by the caller at acquire time to arm a
   * backoff that applies to *this* request: passing it arms (or extends)
   * `retryUntil`, so the request — like every other request — is granted only
   * after the backoff elapses and only once the concurrency and per-minute caps
   * have room. Passing `undefined`/0 leaves any existing backoff in place.
   *
   * Because a backoff is global, arming it after the fact (i.e. calling
   * `markRateLimited()` once this promise has already resolved) can only affect
   * *subsequent* requests. Callers that receive a provider 429 after acquiring
   * should therefore call `markRateLimited()` to protect the next request, and
   * any retry loop must pass `retryAfterMs` into a fresh `acquire()`.
   *
   * Resolves `{ proceed: true }` with a `slotToken` when admitted, or
   * `{ proceed: false }` when the queue is full.
   */
  async acquire(retryAfterMs?: number): Promise<AiRateLimiterPermit> {
    if (retryAfterMs && retryAfterMs > 0) {
      this.armBackoff(retryAfterMs)
    }

    const now = Date.now()
    this.pruneWindow(now)

    if (this.canAdmit(now)) {
      return this.grantSlot(now)
    }

    // Concurrency cap, per-minute cap, or an active backoff: queue if there is room.
    if (this.queue.length >= this.options.queueMax) {
      return { proceed: false }
    }

    return new Promise<AiRateLimiterPermit>((resolve, reject) => {
      this.queue.push({ resolve, reject })
      this.scheduleWake(this.nextWakeAt(now))
    })
  }

  /**
   * Call after an AI request finishes (success or failure).
   *
   * Pass the `slotToken` from the permit when you have it: the release is then
   * idempotent and can never take a slot that belongs to a different request.
   * Calling `release()` with no token is supported for legacy callers and
   * releases one arbitrary outstanding slot, but only when one exists.
   */
  release(slotToken?: AiRateLimiterSlotToken) {
    if (slotToken !== undefined) {
      if (!this.grants.delete(slotToken)) return
      this.inFlight--
    } else {
      const token = this.grants.values().next().value as AiRateLimiterSlotToken | undefined
      if (token === undefined) return
      this.grants.delete(token)
      this.inFlight--
    }
    this.drainQueue()
  }

  /** Mark that the provider told us to back off for `retryAfterMs`. */
  markRateLimited(retryAfterMs?: number) {
    this.armBackoff(retryAfterMs && retryAfterMs > 0 ? retryAfterMs : DEFAULT_BACKOFF_MS)
    this.scheduleWake(this.retryUntil)
    this.drainQueue()
  }

  /** True when a slot may be granted right now. All three gates must pass. */
  private canAdmit(now: number): boolean {
    return (
      now >= this.retryUntil &&
      this.inFlight < this.options.maxConcurrency &&
      this.window.length < this.options.requestsPerMinute
    )
  }

  /** Take a slot and a window entry. Every admission path goes through here. */
  private grantSlot(now: number): AiRateLimiterPermit {
    const slotToken = Symbol('ai-rate-limit-slot')
    this.grants.add(slotToken)
    this.inFlight++
    this.record(now)
    const delayMs = this.retryUntil > now ? this.retryUntil - now : undefined
    return { proceed: true, delayMs, slotToken }
  }

  private drainQueue() {
    while (this.queue.length > 0) {
      const now = Date.now()
      this.pruneWindow(now)
      if (!this.canAdmit(now)) {
        this.scheduleWake(this.nextWakeAt(now))
        return
      }
      const task = this.queue.shift()!
      task.resolve(this.grantSlot(now))
    }
  }

  /**
   * Arm a single timer for whichever limit will free up first: the provider
   * backoff expiring, or the oldest window entry aging out of the 60s window.
   */
  private scheduleWake(at: number | null) {
    if (at === null || this.backoffTimer !== null) return
    this.backoffTimer = setTimeout(() => {
      this.backoffTimer = null
      this.drainQueue()
    }, Math.max(0, at - Date.now()))
  }

  /** Next timestamp at which `canAdmit` could become true, or null if never. */
  private nextWakeAt(now: number): number | null {
    let next: number | null = null
    if (now < this.retryUntil) next = this.retryUntil
    if (this.inFlight >= this.options.maxConcurrency) return null
    if (this.window.length >= this.options.requestsPerMinute) {
      const oldest = this.window[0] + WINDOW_MS
      next = next === null ? oldest : Math.min(next, oldest)
    }
    return next
  }

  private armBackoff(retryAfterMs: number) {
    this.retryUntil = Math.max(this.retryUntil, Date.now() + Math.min(retryAfterMs, MAX_BACKOFF_MS))
  }

  private record(now: number) {
    this.window.push(now)
  }

  private pruneWindow(now: number) {
    const cutoff = now - WINDOW_MS
    while (this.window.length && this.window[0] <= cutoff) {
      this.window.shift()
    }
    if (now >= this.retryUntil) {
      this.retryUntil = 0
    }
  }
}

/** Process-wide singleton limiter. */
let singleton: AiRateLimiter | null = null

export function getAiRateLimiter(options?: Partial<AiRateLimiterOptions>): AiRateLimiter {
  if (!singleton) {
    singleton = new AiRateLimiter(options)
  }
  return singleton
}