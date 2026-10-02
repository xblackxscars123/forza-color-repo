/**
 * @jest-environment node
 *
 * Unit tests for lib/utils/aiRateLimiter.ts.
 *
 * Runs under the Node environment rather than the repo default (jsdom): the
 * limiter is pure Node code built on setTimeout/setInterval + Date.now, so the
 * Node environment avoids jsdom's timer layer entirely. Everything is driven by
 * jest fake timers, so the suite is hermetic - no network, no wall clock.
 */
import { AiRateLimiter } from '../aiRateLimiter'
import type { AiRateLimiterOptions, AiRateLimiterPermit } from '../aiRateLimiter'

const T0 = 1_700_000_000_000
const ENV_KEYS = ['AI_REQUESTS_PER_MINUTE', 'AI_MAX_CONCURRENCY', 'AI_QUEUE_MAX'] as const

const disposers: Array<() => void> = []

/** Tracks whether a promise has settled without awaiting it. */
function watch<T>(promise: Promise<T>) {
  const state: { settled: boolean; value: T | undefined } = { settled: false, value: undefined }
  promise
    .then(value => {
      state.settled = true
      state.value = value
    })
    // dispose() rejects still-queued tasks in afterEach; keep that off the unhandled-rejection path.
    .catch(() => {})
  return state
}

/** Advance fake time, then let every queued microtask/promise callback run. */
async function tick(ms = 0) {
  jest.advanceTimersByTime(ms)
  for (let i = 0; i < 25; i += 1) await Promise.resolve()
}

function makeLimiter(options: Partial<AiRateLimiterOptions>): AiRateLimiter {
  const limiter = new AiRateLimiter(options)
  disposers.push(() => limiter.dispose())
  return limiter
}

function optionsOf(limiter: AiRateLimiter): AiRateLimiterOptions {
  return (limiter as unknown as { options: AiRateLimiterOptions }).options
}

/** Load a fresh copy of the module so DEFAULT_OPTIONS re-read process.env. */
function loadLimiterWithEnv(env: Partial<Record<(typeof ENV_KEYS)[number], string>>): AiRateLimiter {
  jest.resetModules()
  const saved: Record<string, string | undefined> = {}
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key]
    delete process.env[key]
  }
  Object.assign(process.env, env)
  const mod = require('../aiRateLimiter') as typeof import('../aiRateLimiter')
  const limiter = new mod.AiRateLimiter()
  disposers.push(() => limiter.dispose())
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key]
    else process.env[key] = saved[key]
  }
  return limiter
}

beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(T0)
})

afterEach(() => {
  while (disposers.length > 0) disposers.pop()!()
  jest.useRealTimers()
  jest.resetModules()
})

describe('requestsPerMinute is enforced', () => {
  it('admits exactly N of N+1 requests inside one 60s window', async () => {
    const limiter = makeLimiter({ maxConcurrency: 10, requestsPerMinute: 3, queueMax: 10 })

    const admitted: AiRateLimiterPermit[] = []
    for (let i = 0; i < 3; i += 1) admitted.push(await limiter.acquire())
    expect(admitted.map(p => p.proceed)).toEqual([true, true, true])
    admitted.forEach(p => limiter.release(p.slotToken))

    // 4th request in the same window: not admitted.
    const extra = watch(limiter.acquire())
    await tick(0)
    expect(extra.settled).toBe(false)
  })

  it('ages entries out: admission succeeds again past the 60s window', async () => {
    const limiter = makeLimiter({ maxConcurrency: 10, requestsPerMinute: 2, queueMax: 5 })

    const first = await limiter.acquire()
    const second = await limiter.acquire()
    limiter.release(first.slotToken)
    limiter.release(second.slotToken)

    const queued = watch(limiter.acquire())
    await tick(0)
    expect(queued.settled).toBe(false)

    await tick(60_000)
    expect(queued.settled).toBe(true)
    expect(queued.value?.proceed).toBe(true)
  })

  it('a full window with a full queue rejects rather than growing the queue', async () => {
    const limiter = makeLimiter({ maxConcurrency: 10, requestsPerMinute: 2, queueMax: 2 })

    const a = await limiter.acquire()
    const b = await limiter.acquire()
    limiter.release(a.slotToken)
    limiter.release(b.slotToken)

    const q1 = watch(limiter.acquire())
    const q2 = watch(limiter.acquire())
    await tick(0)
    expect(q1.settled).toBe(false)
    expect(q2.settled).toBe(false)

    // Queue is full and the window is full: reject instead of queueing.
    const overflow = await limiter.acquire()
    expect(overflow.proceed).toBe(false)

    // Only the two already-queued requests are ever served; the rejected one is gone.
    await tick(60_000)
    expect(q1.settled).toBe(true)
    expect(q2.settled).toBe(true)
    expect(q1.value?.proceed).toBe(true)
    expect(q2.value?.proceed).toBe(true)
  })
})

describe('429 backoff path grants a real slot (defect 2)', () => {
  it('a backoff grant occupies a concurrency slot until it is released', async () => {
    const limiter = makeLimiter({ maxConcurrency: 1, requestsPerMinute: 50, queueMax: 5 })

    limiter.markRateLimited(1_000)
    const first = watch(limiter.acquire())
    await tick(0)
    expect(first.settled).toBe(false)

    await tick(1_000)
    expect(first.settled).toBe(true)
    expect(first.value?.proceed).toBe(true)

    // The slot must still be held by the backoff grant.
    const second = watch(limiter.acquire())
    await tick(0)
    expect(second.settled).toBe(false)

    limiter.release(first.value?.slotToken)
    await tick(0)
    expect(second.settled).toBe(true)
    expect(second.value?.proceed).toBe(true)
  })

  it('never drives inFlight negative and never exceeds maxConcurrency', async () => {
    const limiter = makeLimiter({ maxConcurrency: 1, requestsPerMinute: 100, queueMax: 10 })

    let active = 0
    let peak = 0

    const runJob = async (retryAfterMs?: number, gate?: Promise<void>) => {
      const permit = await limiter.acquire(retryAfterMs)
      if (!permit.proceed) return false
      active += 1
      peak = Math.max(peak, active)
      await (gate ?? tick(0))
      active -= 1
      limiter.release(permit.slotToken)
      return true
    }

    for (let round = 0; round < 5; round += 1) {
      let openGate = () => {}
      const gate = new Promise<void>(resolve => {
        openGate = resolve
      })

      // A request holds the single slot; a second request acquires with a
      // 1s backoff and then releases exactly once, five times over.
      const holder = runJob(undefined, gate)
      await tick(0)
      expect(active).toBe(1)

      const second = runJob(1_000)
      await tick(1_000)
      expect(active).toBe(1)

      openGate()
      expect(await holder).toBe(true)
      expect(await second).toBe(true)
      expect(peak).toBeLessThanOrEqual(1)
    }

    // The invariant itself: exactly one slot outstanding. Zero would mean a
    // leaked grant; a negative counter would admit a second concurrent request.
    const p1 = await limiter.acquire()
    expect(p1.proceed).toBe(true)
    const p2 = watch(limiter.acquire())
    await tick(0)
    expect(p2.settled).toBe(false)
    limiter.release(p1.slotToken)
    await tick(0)
    expect(p2.settled).toBe(true)
  })
})

describe('release() safety', () => {
  it('ignores releases beyond the number of granted slots', async () => {
    const limiter = makeLimiter({ maxConcurrency: 1, requestsPerMinute: 50, queueMax: 5 })

    const permit = await limiter.acquire()
    limiter.release(permit.slotToken)
    limiter.release(permit.slotToken)
    limiter.release()
    limiter.release()

    const first = await limiter.acquire()
    expect(first.proceed).toBe(true)

    // If the over-releases had corrupted the counter this would be admitted.
    const second = watch(limiter.acquire())
    await tick(0)
    expect(second.settled).toBe(false)

    limiter.release(first.slotToken)
    await tick(0)
    expect(second.settled).toBe(true)
  })

  it('ignores a slot token belonging to a different limiter', async () => {
    const a = makeLimiter({ maxConcurrency: 1, requestsPerMinute: 50, queueMax: 5 })
    const b = makeLimiter({ maxConcurrency: 1, requestsPerMinute: 50, queueMax: 5 })

    const permitA = await a.acquire()
    const permitB = await b.acquire()

    a.release(permitB.slotToken)
    await tick(0)
    const stillHeld = watch(a.acquire())
    await tick(0)
    expect(stillHeld.settled).toBe(false)

    a.release(permitA.slotToken)
    await tick(0)
    expect(stillHeld.settled).toBe(true)
  })
})

describe('markRateLimited', () => {
  it('arms a backoff for subsequent requests', async () => {
    const limiter = makeLimiter({ maxConcurrency: 5, requestsPerMinute: 50, queueMax: 5 })

    limiter.markRateLimited(5_000)
    const next = watch(limiter.acquire())
    await tick(0)
    expect(next.settled).toBe(false)

    await tick(5_000)
    expect(next.settled).toBe(true)
    expect(next.value?.proceed).toBe(true)
  })

  it('falls back to a 2s backoff when no delay is supplied', async () => {
    const limiter = makeLimiter({ maxConcurrency: 5, requestsPerMinute: 50, queueMax: 5 })

    limiter.markRateLimited()
    const next = watch(limiter.acquire())
    await tick(1_999)
    expect(next.settled).toBe(false)

    await tick(1)
    expect(next.settled).toBe(true)
  })

  it('clamps a supplied backoff to 60s', async () => {
    const limiter = makeLimiter({ maxConcurrency: 5, requestsPerMinute: 50, queueMax: 5 })

    limiter.markRateLimited(10 * 60_000)
    const next = watch(limiter.acquire())
    await tick(59_999)
    expect(next.settled).toBe(false)
    await tick(1)
    expect(next.settled).toBe(true)
  })
})

describe('env parsing', () => {
  it('honours AI_REQUESTS_PER_MINUTE, AI_MAX_CONCURRENCY and AI_QUEUE_MAX', () => {
    const limiter = loadLimiterWithEnv({
      AI_REQUESTS_PER_MINUTE: '3',
      AI_MAX_CONCURRENCY: '4',
      AI_QUEUE_MAX: '7',
    })
    expect(optionsOf(limiter)).toEqual({ maxConcurrency: 4, requestsPerMinute: 3, queueMax: 7 })
  })

  it('falls back to defaults for non-positive and unparseable values', () => {
    const limiter = loadLimiterWithEnv({
      AI_REQUESTS_PER_MINUTE: '0',
      AI_MAX_CONCURRENCY: 'not-a-number',
      AI_QUEUE_MAX: '-9',
    })
    expect(optionsOf(limiter)).toEqual({ maxConcurrency: 1, requestsPerMinute: 6, queueMax: 20 })
  })

  it('explicit options win over env defaults', () => {
    jest.resetModules()
    process.env.AI_REQUESTS_PER_MINUTE = '3'
    const mod = require('../aiRateLimiter') as typeof import('../aiRateLimiter')
    const limiter = new mod.AiRateLimiter({ requestsPerMinute: 11 })
    disposers.push(() => limiter.dispose())
    delete process.env.AI_REQUESTS_PER_MINUTE
    expect(optionsOf(limiter).requestsPerMinute).toBe(11)
    expect(optionsOf(limiter).maxConcurrency).toBe(1)
  })
})