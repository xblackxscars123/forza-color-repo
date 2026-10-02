/**
 * @jest-environment node
 *
 * Tests for app/api/tuneforge/ai-tune/route.ts.
 *
 * Runs under the Node environment because this is a server route: it needs the
 * real `fetch`, `Request`/`Response` and `AbortSignal` globals, none of which
 * jsdom provides. The handler resolves GEMINI_API_KEY *inside* the request, so
 * setting it in beforeEach is enough - no real key and no network access.
 *
 * `global.fetch` is stubbed, so provider call counts are exact.
 */
import type { AiRateLimiter } from '@/lib/utils/aiRateLimiter'

const RATE_LIMITER_MODULE = '@/lib/utils/aiRateLimiter'

type RouteHandler = (_request: Request) => Promise<Response>

const FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
]

let fetchMock: jest.Mock
let fetchSpy: jest.SpyInstance
let limiterUnderTest: AiRateLimiter | null = null

const T0 = 1_700_000_000_000

/** Minimal duck-typed Request: the handler only touches `headers` and `json()`. */
function makeRequest(body: unknown): Request {
  return {
    headers: new Headers(),
    json: async () => body,
  } as unknown as Request
}

function validBody(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    userGoal: 'maximize grip on a fast road course',
    carInfo: '2021 Ford Mustang GT',
    ...overrides,
  }
}

/** Load a fresh copy of the route (and therefore a fresh limiter singleton). */
function loadRoute(): RouteHandler {
  const route = require('../route') as { POST: RouteHandler }
  return route.POST
}

function loadLimiterModule(): typeof import('@/lib/utils/aiRateLimiter') {
  return require(RATE_LIMITER_MODULE) as typeof import('@/lib/utils/aiRateLimiter')
}

function okResponse(text: string): Response {
  return {
    ok: true,
    status: 200,
    json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }),
    text: async () => text,
  } as unknown as Response
}

function errorResponse(status: number, body = ''): Response {
  return {
    ok: false,
    status,
    text: async () => body,
  } as unknown as Response
}

/** Let queued microtasks/promise callbacks run to completion. */
async function flush(times = 30) {
  for (let i = 0; i < times; i += 1) await Promise.resolve()
}

async function callRoute(body: unknown): Promise<{ status: number; data: Record<string, unknown> }> {
  const res = await loadRoute()(makeRequest(body))
  const data = (await res.json()) as Record<string, unknown>
  return { status: res.status, data }
}

/** The route must always hand back a renderable markdown string. */
function expectRenderableResponse(data: Record<string, unknown>) {
  expect(typeof data.response).toBe('string')
  expect((data.response as string).length).toBeGreaterThan(0)
  expect(data.error).toBeUndefined()
}

beforeEach(() => {
  process.env.GEMINI_API_KEY = 'test-key-not-real'
  process.env.AI_MAX_CONCURRENCY = '5'
  process.env.AI_REQUESTS_PER_MINUTE = '100'
  process.env.AI_QUEUE_MAX = '20'

  jest.useFakeTimers()
  jest.setSystemTime(T0)
  jest.resetModules()

  fetchMock = jest.fn()
  fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(fetchMock)
  limiterUnderTest = null
})

afterEach(() => {
  if (limiterUnderTest) limiterUnderTest.dispose()
  limiterUnderTest = null
  fetchSpy.mockRestore()
  jest.useRealTimers()
  delete process.env.GEMINI_API_KEY
})

describe('terminal auth failures short-circuit the model chain', () => {
  it('403 issues exactly one provider call, not five', async () => {
    fetchMock.mockResolvedValue(errorResponse(403, 'API key not valid'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    // The money assertion: the chain must not be walked after an auth failure.
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toContain('gemini-2.5-flash')
    expect(fetchMock.mock.calls[0][0]).toContain('test-key-not-real')

    expectRenderableResponse(data)
    expect(data.reason).toEqual('auth: Gemini rejected the API key')
  })

  it('401 issues exactly one provider call and reports the same shape', async () => {
    fetchMock.mockResolvedValue(errorResponse(401, 'API key not valid'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expectRenderableResponse(data)
    expect(data.reason).toEqual('auth: Gemini rejected the API key')
  })

  it('never sends the key anywhere but the Gemini URL', async () => {
    fetchMock.mockResolvedValue(errorResponse(403))

    await callRoute(validBody())

    const init = fetchMock.mock.calls[0][1] as { headers?: Record<string, string> }
    expect(JSON.stringify(init.headers)).not.toContain('test-key-not-real')
  })
})

describe('non-terminal failures keep walking the model chain', () => {
  it('404 advances to the next model and returns that model content', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(404, 'model not found'))
      .mockResolvedValueOnce(okResponse('SECOND MODEL TUNE'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[0][0]).toContain('gemini-2.5-flash')
    expect(fetchMock.mock.calls[1][0]).toContain('gemini-2.5-flash-lite')
    expect(data.response).toBe('SECOND MODEL TUNE')
    expect(data.model).toBe('gemini-2.5-flash-lite')
  })

  it('400 keeps walking the chain like 404', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(400, 'bad request'))
      .mockResolvedValueOnce(okResponse('RECOVERED'))

    const { data } = await callRoute(validBody())

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(data.response).toBe('RECOVERED')
  })

  it('walks all five models and then returns the fallback', async () => {
    fetchMock.mockResolvedValue(errorResponse(404, 'model not found'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(FALLBACK_MODELS.length)
    expectRenderableResponse(data)
    expect(data.reason).toBeUndefined()
  })
})

describe('429 handling', () => {
  it('parses retry_after_seconds, arms markRateLimited and returns the fallback', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    fetchMock.mockResolvedValue(
      errorResponse(429, '{"error":{"details":[{"retry_after_seconds":45}]}}'),
    )

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(markRateLimited).toHaveBeenCalledTimes(1)
    expect(markRateLimited).toHaveBeenCalledWith(45_000)
    expectRenderableResponse(data)

    // The backoff is live: the next acquire cannot be admitted yet.
    const internals = limiter as unknown as { retryUntil: number }
    expect(internals.retryUntil).toBeGreaterThan(Date.now())
  })

  it('parses a stringified retry_after_seconds, which is the real JSON shape', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    // JSON.stringify quotes numeric fields, so the live provider sends the
    // number as a string. The old regex required a bare `(\d+)` and fell
    // through to the 30s default here.
    fetchMock.mockResolvedValue(
      errorResponse(429, '{"error":{"details":[{"retry_after_seconds":"45"}]}}'),
    )

    const { data } = await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(45_000)
    expectRenderableResponse(data)
  })

  it("parses Gemini's retryDelay duration string", async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    // RetryInfo.retryDelay is a protobuf Duration serialized as "45s".
    fetchMock.mockResolvedValue(
      errorResponse(
        429,
        '{"error":{"details":[{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"45s"}]}}',
      ),
    )

    const { data } = await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(45_000)
    expectRenderableResponse(data)
  })

  it('parses a millisecond retryDelay', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    fetchMock.mockResolvedValue(
      errorResponse(429, '{"error":{"details":[{"retryDelay":"1500ms"}]}}'),
    )

    const { data } = await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(1_500)
    expectRenderableResponse(data)
  })

  it('parses a bare numeric retryDelay', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    fetchMock.mockResolvedValue(errorResponse(429, '{"error":{"details":[{"retryDelay":45}]}}'))

    const { data } = await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(45_000)
    expectRenderableResponse(data)
  })

  it('clamps an over-long hint to the 60s ceiling', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    fetchMock.mockResolvedValue(
      errorResponse(429, '{"error":{"details":[{"retryDelay":"3600s"}]}}'),
    )

    await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(60_000)
  })

  it('never produces NaN: malformed hints fall back to the 30s default', async () => {
    const malformed = [
      'RESOURCE_EXHAUSTED',
      '{"error":{"details":[{"retry_after_seconds":"soon"}]}}',
      '{"error":{"details":[{"retry_after_seconds":null}]}}',
      '{"error":{"details":[{"retryDelay":"abc"}]}}',
      '{"error":{"details":[{"retry_delay":{}}]}}',
      '{"error":{"details":[{"retry_after_seconds":""}]}}',
      '{"error":{"details":[{"retry_after_seconds":0}]}}',
      '{"error":{"details":[{"retryDelay":"0s"}]}}',
      '{"error":{"details":[{"retry_after_seconds":-5}]}}',
      '',
    ]

    for (const body of malformed) {
      jest.resetModules()
      fetchMock = jest.fn()
      fetchSpy.mockImplementation(fetchMock)
      fetchMock.mockResolvedValue(errorResponse(429, body))

      const { getAiRateLimiter } = loadLimiterModule()
      const limiter = getAiRateLimiter()
      const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

      const { data } = await callRoute(validBody())

      const armed = markRateLimited.mock.calls[0][0] as number
      // NaN reaching markRateLimited would silently disable the backoff, so
      // every input must land on a usable finite number.
      expect({ body, armed }).toEqual({ body, armed: 30_000 })
      expect(Number.isFinite(armed)).toBe(true)
      expectRenderableResponse(data)

      limiter.dispose()
    }
  })

  it('falls back to 30s when the provider gives no Retry-After hint', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter
    const markRateLimited = jest.spyOn(limiter, 'markRateLimited')

    fetchMock.mockResolvedValue(errorResponse(429, 'RESOURCE_EXHAUSTED'))

    const { data } = await callRoute(validBody())

    expect(markRateLimited).toHaveBeenCalledWith(30_000)
    expectRenderableResponse(data)
  })

  it('does not walk further models after a 429', async () => {
    fetchMock.mockResolvedValue(errorResponse(429, 'RESOURCE_EXHAUSTED'))

    await callRoute(validBody())

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('no key configured', () => {
  it('returns the fallback with zero provider calls', async () => {
    delete process.env.GEMINI_API_KEY

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    expectRenderableResponse(data)
    expect(data.reason).toBeUndefined()
  })
})

describe('input cap', () => {
  it('rejects a userGoal over 4000 characters with 400 and no provider call', async () => {
    const { status, data } = await callRoute(validBody({ userGoal: 'x'.repeat(4001) }))

    expect(status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(data.response).toBeUndefined()
    expect(data.error).toEqual(expect.stringContaining('4000'))
  })

  it('rejects a carInfo over 4000 characters with 400 and no provider call', async () => {
    const { status, data } = await callRoute(validBody({ carInfo: 'y'.repeat(4001) }))

    expect(status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(data.error).toEqual(expect.stringContaining('4000'))
  })

  it('accepts input at exactly 4000 characters', async () => {
    fetchMock.mockResolvedValue(okResponse('AT THE LIMIT'))

    const { status, data } = await callRoute(validBody({ userGoal: 'x'.repeat(4000) }))

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(data.response).toBe('AT THE LIMIT')
  })

  it('rejects a missing userGoal/carInfo before any provider call', async () => {
    const { status, data } = await callRoute({ userGoal: '   ', carInfo: '' })

    expect(status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(data.error).toEqual(expect.stringContaining('Missing required fields'))
  })
})

describe('acquire timeout path', () => {
  it('falls back with a timeout reason and leaves no outstanding slot', async () => {
    // One slot only: the route's own acquire() has to queue behind us.
    process.env.AI_MAX_CONCURRENCY = '1'

    const { getAiRateLimiter } = loadLimiterModule()
    const POST = loadRoute()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    const held = await limiter.acquire()
    expect(held.proceed).toBe(true)

    const pending = POST(makeRequest(validBody()))
    await flush()
    await jest.advanceTimersByTimeAsync(10_000)

    const res = await pending
    const data = (await res.json()) as Record<string, unknown>

    expect(res.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    expectRenderableResponse(data)
    expect(data.reason).toEqual('timeout: rate limiter queue was full')

    const internals = limiter as unknown as { inFlight: number; queue: unknown[] }
    expect(internals.inFlight).toBe(1)
    expect(internals.queue.length).toBe(1)

    // Free the slot. The abandoned queue entry is granted and then released by
    // the route's late .then(), so the limiter must end up fully drained.
    limiter.release(held.slotToken)
    await flush()

    expect(internals.queue.length).toBe(0)
    expect(internals.inFlight).toBe(0)
  })
})

describe('acquire race timer hygiene', () => {
  it('leaves no pending timer when acquire() wins the race', async () => {
    // Before the fix the 10s guard survived a fast acquire, so a settled
    // request still held a live handle for another ten seconds.
    fetchMock.mockResolvedValue(okResponse('FAST'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(data.response).toBe('FAST')

    // Exactly one timer left: the limiter's own 30s prune interval. Before the
    // fix this was 2 - the prune interval plus the un-cleared 10s guard.
    expect(jest.getTimerCount()).toBe(1)
  })

  it('leaves no pending timer on the timeout outcome either', async () => {
    process.env.AI_MAX_CONCURRENCY = '1'

    const { getAiRateLimiter } = loadLimiterModule()
    const POST = loadRoute()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    const held = await limiter.acquire()
    expect(held.proceed).toBe(true)

    const pendingResponse = POST(makeRequest(validBody()))
    await flush()
    await jest.advanceTimersByTimeAsync(10_000)

    const res = await pendingResponse
    expect(res.status).toBe(200)
    expect(((await res.json()) as Record<string, unknown>).reason).toEqual(
      'timeout: rate limiter queue was full',
    )

    // Only the limiter's own prune interval should remain.
    expect(jest.getTimerCount()).toBe(1)

    limiter.release(held.slotToken)
    await flush()
  })

  it('keeps timedOut consistent with the promise that actually won', async () => {
    // A 200 response proves acquire() won, so the timeout branch must not have
    // run and the slot must have been released through the normal finally path.
    fetchMock.mockResolvedValue(okResponse('GRANTED'))

    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    const { data } = await callRoute(validBody())
    expect(data.response).toBe('GRANTED')
    expect(data.reason).toBeUndefined()

    const internals = limiter as unknown as { inFlight: number }
    expect(internals.inFlight).toBe(0)
  })
})

describe('provider abort path', () => {
  it('returns the fallback when the provider call rejects and releases the slot', async () => {
    const { getAiRateLimiter } = loadLimiterModule()
    const POST = loadRoute()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    // What fetch does when the 30s AbortSignal.timeout fires.
    const abortError = Object.assign(new Error('The operation was aborted'), { name: 'AbortError' })
    fetchMock.mockRejectedValue(abortError)

    const res = await POST(makeRequest(validBody()))
    const data = (await res.json()) as Record<string, unknown>

    expect(res.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expectRenderableResponse(data)

    const internals = limiter as unknown as { inFlight: number }
    expect(internals.inFlight).toBe(0)
  })

  it('releases the slot on every terminal status path', async () => {
    for (const status of [401, 403, 429, 404, 500]) {
      jest.resetModules()
      fetchMock = jest.fn()
      fetchSpy.mockImplementation(fetchMock)
      fetchMock.mockResolvedValue(errorResponse(status))

      const { getAiRateLimiter } = loadLimiterModule()
      const limiter = getAiRateLimiter()

      await loadRoute()(makeRequest(validBody()))
      await flush()

      const internals = limiter as unknown as { inFlight: number }
      expect({ status, inFlight: internals.inFlight }).toEqual({ status, inFlight: 0 })
      limiter.dispose()
    }
  })
})

describe('car-detail client contract (app/tuneforge/car/[slug]/client.tsx)', () => {
  it('serves a payload with no mode field that renders as markdown', async () => {
    fetchMock.mockResolvedValue(okResponse('**Goal confirmed:** track day'))

    // Exactly the body client.tsx sends: no `mode`, no `compound`.
    const { status, data } = await callRoute({
      userGoal: 'how do I get more grip?',
      carInfo: '2018 Nissan GT-R',
      drivetrain: 'AWD',
      weight: 1752,
      power: 565,
      piClass: 'PI',
      piValue: 8,
      currentTune: { 'tire-pressure-front': 28 },
    })

    expect(status).toBe(200)
    expect(data.error).toBeUndefined()
    expect(typeof data.response).toBe('string')
    expect(data.response as string).toContain('**Goal confirmed:** track day')
  })

  it('serves a renderable response on the fallback path too', async () => {
    delete process.env.GEMINI_API_KEY

    const { data } = await callRoute({
      userGoal: 'how do I get more grip?',
      carInfo: '2018 Nissan GT-R',
      drivetrain: 'AWD',
    })

    expectRenderableResponse(data)
  })

  it('passes an AbortSignal to fetch so a hung provider cannot hang the route', async () => {
    fetchMock.mockResolvedValue(okResponse('done'))

    await loadRoute()(makeRequest(validBody()))

    const init = fetchMock.mock.calls[0][1] as { signal?: AbortSignal }
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect(init.signal!.aborted).toBe(false)
  })
})
/**
 * Every successful tune response must identify where its text came from:
 * `source: 'ai'` with a model id string, or `source: 'fallback'` with
 * `model: null`. `model` is always present on a 200 - never omitted, never the
 * literal string 'fallback'.
 */
describe('response source/model contract', () => {
  it('marks the no-API-key response as a fallback with a null model', async () => {
    delete process.env.GEMINI_API_KEY

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toBeUndefined()
  })

  it('marks a rate-limiter-denied response as a fallback with a null model', async () => {
    process.env.AI_MAX_CONCURRENCY = '1'
    process.env.AI_REQUESTS_PER_MINUTE = '1'
    process.env.AI_QUEUE_MAX = '1'
    fetchMock.mockResolvedValue(okResponse('NEVER REACHED'))

    const { getAiRateLimiter } = loadLimiterModule()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    const held = await limiter.acquire()
    expect(held.proceed).toBe(true)

    // Occupy the single queue slot, so the route's own acquire() is refused
    // outright. Left free, it would queue and take the 10s timeout branch
    // instead of the permit-denied branch under test.
    const queued = limiter.acquire()
    await flush()
    const internals = limiter as unknown as { queue: unknown[] }
    expect(internals.queue.length).toBe(1)

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toBeUndefined()

    limiter.release(held.slotToken)
    // The queued grant lands on a limiter wake timer, so fake timers must reach it.
    await jest.advanceTimersByTimeAsync(60_000)
    await queued
    limiter.dispose()
    limiterUnderTest = null
  })

  it('keeps the acquire-timeout reason alongside the fallback contract', async () => {
    process.env.AI_MAX_CONCURRENCY = '1'

    const { getAiRateLimiter } = loadLimiterModule()
    const POST = loadRoute()
    const limiter = getAiRateLimiter()
    limiterUnderTest = limiter

    const held = await limiter.acquire()
    expect(held.proceed).toBe(true)

    const pending = POST(makeRequest(validBody()))
    await flush()
    await jest.advanceTimersByTimeAsync(10_000)

    const res = await pending
    const data = (await res.json()) as Record<string, unknown>

    expect(res.status).toBe(200)
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toEqual('timeout: rate limiter queue was full')

    limiter.release(held.slotToken)
    await flush()
  })

  it('keeps the auth reason alongside the fallback contract on 403', async () => {
    fetchMock.mockResolvedValue(errorResponse(403, 'API key not valid'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toEqual('auth: Gemini rejected the API key')
  })

  it('marks the 429 response as a fallback with a null model', async () => {
    fetchMock.mockResolvedValue(errorResponse(429, 'RESOURCE_EXHAUSTED'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toBeUndefined()
  })

  it('marks the exhausted model chain as a fallback with a null model', async () => {
    fetchMock.mockResolvedValue(errorResponse(404, 'model not found'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(FALLBACK_MODELS.length)
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toBeUndefined()
  })

  it('marks the outer-catch response as a fallback with a null model', async () => {
    // What fetch does when the 30s AbortSignal.timeout fires, which rejects
    // out of the model loop and lands in the handler's outer catch.
    fetchMock.mockRejectedValue(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' }))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expectRenderableResponse(data)
    expect(data.source).toBe('fallback')
    expect(data.model).toBeNull()
    expect(data.reason).toBeUndefined()
  })

  it('marks a real provider response as an ai response with a model id', async () => {
    fetchMock.mockResolvedValue(okResponse('**Goal confirmed:** drift setup'))

    const { status, data } = await callRoute(validBody())

    expect(status).toBe(200)
    expect(data.response).toBe('**Goal confirmed:** drift setup')
    expect(data.source).toBe('ai')
    expect(typeof data.model).toBe('string')
    expect(data.model).toBe('gemini-2.5-flash')
  })

  it('reports source ai for whichever model in the chain finally answered', async () => {
    fetchMock
      .mockResolvedValueOnce(errorResponse(404, 'model not found'))
      .mockResolvedValueOnce(okResponse('SECOND MODEL TUNE'))

    const { data } = await callRoute(validBody())

    expect(data.source).toBe('ai')
    expect(data.model).toBe('gemini-2.5-flash-lite')
  })

  it('does not add source or model to the 400 validation errors', async () => {
    const unparseable = {
      headers: new Headers(),
      json: async () => {
        throw new SyntaxError('Unexpected token < in JSON')
      },
    } as unknown as Request

    const badJson = await loadRoute()(unparseable)
    expect(badJson.status).toBe(400)
    expect(Object.keys((await badJson.json()) as Record<string, unknown>)).toEqual(['error'])

    const missing = await callRoute({ userGoal: '   ', carInfo: '' })
    expect(missing.status).toBe(400)
    expect(Object.keys(missing.data)).toEqual(['error'])

    const tooLong = await callRoute(validBody({ userGoal: 'x'.repeat(4001) }))
    expect(tooLong.status).toBe(400)
    expect(Object.keys(tooLong.data)).toEqual(['error'])

    expect(fetchMock).not.toHaveBeenCalled()
  })
})