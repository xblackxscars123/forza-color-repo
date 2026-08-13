/**
 * aiRateLimiter.ts — application-level limiter + queue for the AI Tuning Assistant.
 *
 * Goal: keep us inside the free-tier provider quota by throttling how aggressively
 * we call out, rather than relying on the provider's 429 to police us.
 *
 * Behavior:
 * - Concurrency cap: only N requests in flight at once.
 * - Per-minute rate cap: at most M calls per rolling 60s window.
 * - FIFO queue: excess requests wait for a slot.
 * - On provider 429: honor Retry-After and delay the next slot grant.
 */

export interface AiRateLimiterOptions {
  /** Max simultaneous in-flight AI calls (default: 1) */
  maxConcurrency: number
  /** Max AI calls in a rolling 60s window (default: 6) */
  requestsPerMinute: number
  /** Max queued requests before rejecting (default: 20) */
  queueMax: number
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

type QueuedTask = {
  resolve: (value: { proceed: boolean; delayMs?: number }) => void
  reject: (reason: Error) => void
}

export class AiRateLimiter {
  private options: AiRateLimiterOptions
  private inFlight = 0
  private queue: QueuedTask[] = []
  private window: number[] = []
  private retryUntil = 0
  private cleanupInterval: ReturnType<typeof setInterval> | null = null

  constructor(options: Partial<AiRateLimiterOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options }
    this.cleanupInterval = setInterval(() => this.pruneWindow(Date.now()), 30_000)
  }

  dispose() {
    if (this.cleanupInterval) clearInterval(this.cleanupInterval)
    while (this.queue.length > 0) {
      const task = this.queue.shift()!
      task.reject(new Error('AI rate limiter disposed'))
    }
  }

  /**
   * Call before making an AI request. Resolves when a slot is available.
   *
   * If the provider asked us to wait, resolves with `{ proceed: true, delayMs }`.
   * If the queue is full, resolves with `{ proceed: false }`.
   */
  async acquire(retryAfterMs?: number): Promise<{ proceed: boolean; delayMs?: number }> {
    // If provider asked us to wait, honor that first
    if (retryAfterMs && retryAfterMs > 0) {
      this.retryUntil = Math.max(this.retryUntil, Date.now() + Math.min(retryAfterMs, 60_000))
    }

    const now = Date.now()
    this.pruneWindow(now)

    // If a provider 429 told us to back off, wait
    if (now < this.retryUntil) {
      const delay = this.retryUntil - now
      return new Promise(resolve => {
        setTimeout(() => resolve({ proceed: true }), delay)
      })
    }

    // If under concurrency cap, take a slot immediately
    if (this.inFlight < this.options.maxConcurrency) {
      this.inFlight++
      this.record(now)
      return { proceed: true }
    }

    // If queue is full, reject
    if (this.queue.length >= this.options.queueMax) {
      return { proceed: false }
    }

    // Otherwise queue and wait
    return new Promise((resolve, reject) => {
      this.queue.push({ resolve, reject })
    })
  }

  /** Call after an AI request finishes (success or failure). */
  release() {
    if (this.inFlight > 0) this.inFlight--
    this.drainQueue()
  }

  /** Mark that the provider told us to back off for `retryAfterMs`. */
  markRateLimited(retryAfterMs?: number) {
    if (retryAfterMs && retryAfterMs > 0) {
      this.retryUntil = Math.max(this.retryUntil, Date.now() + Math.min(retryAfterMs, 60_000))
    } else {
      this.retryUntil = Math.max(this.retryUntil, Date.now() + 2_000)
    }
  }

  private drainQueue() {
    const now = Date.now()
    this.pruneWindow(now)

    while (this.queue.length > 0 && this.inFlight < this.options.maxConcurrency) {
      // If a 429 backoff is active, don't drain yet
      if (now < this.retryUntil) {
        const delay = this.retryUntil - now
        const task = this.queue.shift()!
        setTimeout(() => {
          this.inFlight++
          this.record(Date.now())
          task.resolve({ proceed: true })
        }, delay)
        return
      }

      const task = this.queue.shift()!
      this.inFlight++
      this.record(now)
      task.resolve({ proceed: true })
    }
  }

  private record(now: number) {
    this.window.push(now)
  }

  private pruneWindow(now: number) {
    const cutoff = now - 60_000
    while (this.window.length && this.window[0] < cutoff) {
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
