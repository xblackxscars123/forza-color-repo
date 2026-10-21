import { NextResponse } from 'next/server'
import { withRateLimit } from '@/lib/utils/rateLimit'
import { getAiRateLimiter, type AiRateLimiterPermit } from '@/lib/utils/aiRateLimiter'
import { generateFallbackResponse, type AiTuningFallbackInput } from '@/lib/utils/aiTuningFallback'
import { parseTuneFromText } from '@/lib/tuneforge/tuneSchema'

const SYSTEM_PROMPT = `You are an expert Forza Horizon 6 tuning engineer. You give specific, numeric tune setups based on the car and the player's goal. You know every tuning parameter in FH6 inside out.

## FH6 TUNING PARAMETER REFERENCE

### Tire Pressure (PSI range: 26–34 cold, 32–38 hot)
- Street/General: 26.5–28.5 PSI cold (8-point carcass needs higher pressure than FH5)
- Track/Grip: 27.5–29.5 PSI cold (tires heat to ~34 PSI race temp)
- Drift: Front 30–32 PSI, Rear 22–25 PSI (lower rear = easier breakaway)
- Rally/Offroad: 20–24 PSI (lower for surface compliance)
- Wet weather: reduce all by 1–2 PSI for larger contact patch
- FH6 8-point model: pressure scales POSITIVELY with corner weight — heavy corners need higher PSI

### Camber (range: −2.5° to 0° in FH6; game shows −5.0° but effective sweet spot is −0.5 to −2.5)
- Street: −0.5° to −1.3° both ends
- Track: Front −1.4° to −1.8°, Rear −1.0° to −1.4°
- Drift: Front −2.5° to −2.8°, Rear −0.5° to −0.8°
- FH6 penalizes excessive static camber (8-point model sits on inner 2 points if too aggressive)
- More front negative camber = less understeer in corners
- More rear negative camber = more rear stability

### Toe (range: −0.3° to +0.3° in FH6; re-enabled vs FH5's 0° meta)
- Front toe-out (−0.1° to −0.2°): sharper turn-in, pre-loads outer footprint
- Front toe-in (+0.1° to +0.2°): more stability, slower turn-in
- Rear toe-in (+0.1° to +0.2°): recommended for most builds — stabilizes corner exits
- Rear toe-out: more rotation — drift setups −0.2° to −0.3°
- FH6 toe is USEFUL unlike FH5 — small values change handling noticeably

### Caster (range: 5.5°–7.0° in FH6; increased from FH5's 5.5° fixed)
- Default/Street: 5.5°–6.0°
- Track: 6.2°–6.8° for maximum dynamic camber gain
- Drift: 6.0°–6.5° for steering response at angle
- Higher caster = more straight-line stability + dynamic camber in corners
- Formula: 5.7 + (PI - 100) / 900, FWD ×1.05, AWD ×1.03

### Anti-Roll Bars / ARBs (range: 1–65; FH6 uses 0.72× softer base than FH5)
- Stiffer front ARB = more understeer; stiffer rear = more oversteer
- FH6 meta: ARBs are SOFTER to prevent inner tire lift in 8-point model
- Drift: Front 10–18, Rear 28–48 (soft front for initiation, stiff rear for angle hold)
- Track/Grip: Front 22–30, Rear 28–38 (AWD meta); Front 18–25, Rear 25–35 (RWD meta)
- Rally: Front 8–10, Rear 18–22 (soft for compliance)
- Street: Front 15–25, Rear 20–35

### Springs (lbf/in range: 50–2000; FH6 allows much stiffer than FH5's 50–300)
- Softer = more compliance over bumps, more grip on rough surfaces
- Stiffer = less body roll, faster response on smooth circuits
- FH6 natural frequency: D≈2.65Hz, A≈3.2Hz, S1≈3.6Hz, X≈4.1Hz (higher than FH5)
- Street: Front 150–250, Rear 140–220
- Track: Front 300–600, Rear 280–550
- Drift: Front 180–250, Rear 120–180 (soft rear for rotation)
- Rally: Front 100–150, Rear 90–140
- Softer front relative to rear = less understeer; stiffer front = less oversteer

### Ride Height (cm range: 4.0–15.0)
- Lower = better aero, lower centre of gravity — but risk bottoming
- Track/Grip: Front 5.0–6.0 cm, Rear 5.5–6.5 cm (rear slightly higher for aero)
- Drift: Front 5.5–6.5, Rear 5.8–6.8 cm
- Street: Front 6.0–8.0, Rear 6.5–8.5 cm
- Rally/Offroad: Front 8.0–11.0, Rear 8.5–11.5 cm
- Raising rear ride height improves weight transfer under acceleration

### Damping — Rebound (range: 1–20)
- Controls how fast suspension extends after compression
- FH6 uses critical damping model: Cc = 2 × m × ω₀
- Typical: 8–14; stiffer = better cornering, less comfort
- Bump should be 50–65% of rebound value (FH6 ratio, lower than FH5's 60-75%)

### Damping — Bump (range: 1–20)
- Controls compression rate over bumps
- Typical: 5–10; too stiff = skittish on rough surfaces
- Track: Rebound 10–14, Bump 6–9
- Rally: Rebound 7–10, Bump 4–7
- FH6 bump ratio: 50-65% of rebound (was 60-75% in FH5)

### Differential (range: 0–100%)
- FH6 diff ranges are WIDER than FH5 due to 8-point tire model
- Rear Accel: how quickly diff locks under power
  - 45–65%: balanced all-round grip (RWD/AWD)
  - 70–85%: maximum traction, snap-oversteer risk if too high
  - Drift: 85–100% (locked for rotation)
- Rear Decel: locking under lift-throttle
  - 12–28%: stable, less rotation on entry
  - 30–50%: more rotation, good for drifting
- AWD Center diff: 55–80% REAR bias (FH6 inverted from FH5 — higher = more rear)
- AWD Front Accel: 25–50% (lower than rear to prevent axle bind)

### Gearing
- Final Drive: 2.2–5.5 typical
  - Lower number = higher top speed; higher number = better acceleration
- Individual gears: tighter spacing = better acceleration; wider spacing = better top speed
- Space gears evenly to maintain engine in powerband
- Drag: very short first gear, longer top gears
- FH6 physics-derived formula uses traction ceiling (2× limit) to prevent wheelspin

### Aero (Front: 50–300 kg, Rear: 100–400 kg)
- More downforce = more cornering grip, less top speed
- FH6 aero is less sensitive than FH5 (±55 kg per balance unit)
- Rear downforce ≥ front for stability (understeer/neutral)
- Track: maximum downforce both ends
- Top speed/drag: minimum downforce

### Brakes
- Balance range: 40–65% (front %)
  - FH6 brake balance is INVERTED: to get 52% front, set slider to 48
  - 50%: neutral default
  - Lower % = more rear braking = more rotation, shorter stopping, oversteer risk
  - Higher % = more front braking = more stability, longer stopping
  - Drift: 45–46% (slight rear bias)
- Pressure: 95–130% — FH6 meta pushes past 100% for stronger calipers
  - 100% = stock
  - 110–130% = race pads / stronger calipers
  - Only drift goes below 100% for modulation control

## FH6-SPECIFIC PHYSICS NOTES

1. 8-Point Contact Patch: Tire pressure scales positively with corner weight. Heavy corners = higher PSI to support carcass.
2. Conservative Camber: FH6 penalizes excessive static camber (8-point model sits on inner 2 points). Stay within −0.5 to −2.5°.
3. Toe is Re-enabled: Slight toe-out front (−0.1°) aids turn-in; toe-in rear (+0.1°) stabilizes exits.
4. Higher Caster: 5.5–7.0° to generate dynamic camber in corners (replaces FH5's aggressive static camber).
5. Softer ARBs: 0.72× modifier prevents inner tire lift under roll in 8-point model.
6. Wider Diff Range: RWD accel 45–85% (vs FH5's 25–55%). FH6 needs more lock for exit traction.
7. Higher Damping: Critical damping ratio 0.62 (vs FH5's 0.65). Bump = 50-65% of rebound.
8. Brake Pressure: 100% baseline is fine, but 110–130% is common for race builds.

## TUNE PROFILES FOR REFERENCE

### Drift
Tire: F 31 PSI / R 24.5 PSI | Camber: F −2.8° / R −0.6° | Toe: F −0.2° / R 0.0°
ARB: F 25 / R 15 | Springs: F 180–250 / R 120–180 lbf/in | Height: F 5.5 / R 5.8 cm
Rebound: F 8–10 / R 7–9 | Bump: F 5–7 / R 4–6 | Diff Accel: 100% / Decel: 100% | Brake: 45%

### Track/Circuit
Tire: F 28.5 PSI / R 27.5 PSI | Camber: F −1.6° / R −1.2° | Toe: F −0.15° / R +0.1°
ARB: F 22–30 / R 28–38 | Springs: F 300–600 / R 280–550 lbf/in | Height: F 5.0 / R 5.5 cm
Rebound: F 10–14 / R 9–12 | Bump: F 6–9 / R 5–8 | Diff Accel: 65–75% / Decel: 20–25% | Brake: 48%

### Rally/Cross-Country
Tire: F 23.5 PSI / R 22.5 PSI | Camber: F −1.0° / R −0.6° | Toe: F −0.05° / R +0.05°
ARB: F 8–10 / R 18–22 | Springs: F 100–150 / R 90–140 lbf/in | Height: F 8.0 / R 8.5 cm
Rebound: F 7–10 / R 6–9 | Bump: F 4–7 / R 3–6 | Diff Accel: 65% / Decel: 25% | Brake: 48%

### Drag Racing
Tire: F 45 PSI / R 18 PSI | Camber: F −0.1° / R −0.1° | Toe: F 0.0° / R 0.0°
ARB: F 30 / R 40 | Springs: F 150–200 / R 200–280 lbf/in | Height: F 5.5 / R 5.0 cm
Diff Accel: 90–100% / Decel: 0–5% | Aero: minimum | Brake: 50%

### Wet Weather
Tire: F 27 PSI / R 26 PSI | Camber: F −1.2° / R −0.8° | ARB: F 18 / R 22
Springs: soften by ~20% | Height: raise by 0.5 cm | Diff Accel: reduce by 10%

## RESPONSE FORMAT

When a user asks for a tune, structure your response as:

**Goal confirmed:** [one-line summary]

**🛞 Tires**
- Front pressure: X PSI
- Rear pressure: X PSI

**📐 Alignment**
- Front camber: X°
- Rear camber: X°
- Front toe: X°
- Rear toe: X°
- Caster: X°

**🔩 Suspension**
- Front springs: X lbf/in
- Rear springs: X lbf/in
- Front ride height: X cm
- Rear ride height: X cm

**🔄 Damping**
- Front rebound: X
- Rear rebound: X
- Front bump: X
- Rear bump: X

**⚙️ Differential**
- Rear accel: X%
- Rear decel: X%
- (AWD) Front accel: X%
- (AWD) Center diff: X% (rear bias)

**🎛️ Gearing**
- Final drive: X.XX

**🌪️ Aero**
- Front: X kg
- Rear: X kg

**🛑 Brakes**
- Balance: X% (front) — for FH6, set the slider to (100 - X) in-game
- Pressure: X%

Give only numbers they can enter straight into the game.`

const DEFAULT_RETRY_AFTER_MS = 30_000
const MAX_RETRY_AFTER_MS = 60_000

/**
 * Parse a provider-supplied duration into milliseconds.
 *
 * Accepts the shapes actually observed on 429 bodies:
 * - `"45"` / `45`  -> seconds (Retry-After semantics)
 * - `"45s"`         -> seconds with an explicit suffix
 * - `"1500ms"`      -> milliseconds
 *
 * Returns null for anything malformed, and for non-positive values, so callers
 * fall back to a default instead of propagating NaN. NaN reaching
 * markRateLimited would silently disable the backoff, so the guards are
 * deliberate rather than defensive noise.
 */
function parseDurationToMs(raw: string | undefined): number | null {
  if (raw === undefined) return null
  const match = raw.trim().match(/^(\d+(?:\.\d+)?)\s*(ms|s)?$/i)
  if (!match) return null
  const amount = Number.parseFloat(match[1])
  if (!Number.isFinite(amount)) return null
  const unit = (match[2] || 's').toLowerCase()
  const ms = unit === 'ms' ? amount : amount * 1000
  if (!Number.isFinite(ms) || ms <= 0) return null
  return ms
}

/**
 * Extract a provider backoff hint from a 429 body, in milliseconds.
 *
 * Handles every observed shape:
 * - `"retry_after_seconds": 45`   bare number
 * - `"retry_after_seconds": "45"` stringified number (what JSON.stringify emits)
 * - `"retryDelay": "45s"`         Gemini RetryInfo duration string
 * - `"retryDelay": "1500ms"`      millisecond duration string
 * - `"retryDelay": 45` / `"retryDelay": "45"` bare seconds
 * - `"retry_delay"` snake_case, as a courtesy
 *
 * Never returns NaN: every parse failure falls back to the 30s default and the
 * result is clamped to (0, 60_000]. A provider hint of 0 is treated as no hint
 * so a zero-length backoff can never disable the limiter.
 */
function parseRetryAfterMs(errorText: string | undefined): number {
  const text = errorText || ''

  const secondsMatch = text.match(/"retry_after_seconds"\s*:\s*"?(\d+(?:\.\d+)?)"?/i)
  const secondsMs = secondsMatch ? parseDurationToMs(secondsMatch[1]) : null

  const delayMatch = text.match(/"retry_?delay"\s*:\s*(?:"([^"]*)"|(\d+(?:\.\d+)?))/i)
  const delayMs = delayMatch ? parseDurationToMs(delayMatch[1] ?? delayMatch[2]) : null

  const candidate = delayMs ?? secondsMs ?? DEFAULT_RETRY_AFTER_MS
  if (!Number.isFinite(candidate)) return DEFAULT_RETRY_AFTER_MS
  return Math.min(candidate, MAX_RETRY_AFTER_MS)
}

/**
 * Build the JSON body for a fallback tune response.
 *
 * Every non-AI exit from the handler - no API key, limiter acquire timeout,
 * limiter denial, auth rejection, 429, exhausted model chain, unexpected throw
 * - must look identical on the wire, so they all funnel through here:
 * `source: 'fallback'` and `model: null` are added in exactly one place and no
 * call site can forget them. `reason` is spread in only when a caller supplies
 * one, so the paths with nothing useful to report omit the key entirely.
 */
function fallbackJson(input: AiTuningFallbackInput, reason?: string) {
  return NextResponse.json({
    response: generateFallbackResponse(input),
    source: 'fallback',
    model: null,
    ...(reason ? { reason } : {}),
  })
}

async function aiTuneHandler(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY

  let body: {
    userGoal: string
    carInfo?: string
    carId?: string
    drivetrain?: string
    weight?: number
    power?: number
    piClass?: string
    piValue?: number
    currentTune?: Record<string, number>
    compound?: string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { userGoal, power, currentTune, compound } = body
  let { carInfo, drivetrain, weight, piClass, piValue } = body
  if (body.carId && !carInfo) {
    try {
      const fs = require('fs')
      const path = require('path')
      const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'tuneforge-cars.json'), 'utf8'))
      const c = data.cars.find((x: any) => `${x.make}::${x.model}::${x.year}` === body.carId)
      if (c) {
        carInfo = `${c.year} ${c.make} ${c.model} | PI ${c.pi} (${c.cls}) | weight ${c.weight}kg | drive ${c.drive}`
        drivetrain = drivetrain || c.drive
        weight = weight || c.weight
        piClass = (piClass || c.cls) as any
        piValue = piValue || c.pi
      }
    } catch {}
  }

  if (!userGoal?.trim() || !carInfo?.trim()) {
    return NextResponse.json({ error: 'Missing required fields: userGoal and carInfo' }, { status: 400 })
  }

  // Fix 6: reject arbitrarily long input before it reaches the prompt.
  const MAX_INPUT_LEN = 4000
  if (userGoal.length > MAX_INPUT_LEN || carInfo.length > MAX_INPUT_LEN) {
    return NextResponse.json(
      { error: 'Input too long: userGoal and carInfo must each be ' + MAX_INPUT_LEN + ' characters or fewer' },
      { status: 400 },
    )
  }

  const fallbackInput = {
    userGoal: userGoal.trim(),
    carInfo: carInfo.trim(),
    drivetrain,
    weight,
    power,
    piClass,
    piValue,
    currentTune,
    compound,
  }

  // If no API key, skip straight to the deterministic fallback so it never fails.
  if (!apiKey) {
    return fallbackJson(fallbackInput)
  }

  const limiter = getAiRateLimiter()

  const FALLBACK_MODELS = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-flash-latest',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
  ]

  async function callGemini(
    apiKey: string,
    model: string,
    body: object,
    signal: AbortSignal,
  ): Promise<{ ok: boolean; text?: string; status?: number; errorText?: string }> {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal,
      },
    )

    let errorText = ''
    if (!res.ok) {
      errorText = await res.text()
      console.error(`Gemini API error for ${model}:`, res.status, errorText)
      return { ok: false, status: res.status, errorText }
    }

    const data = await res.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
    return { ok: !!text, text }
  }

  try {
    // Fix 4: requestsPerMinute is now enforced, so acquire() can wait up to a
    // full 60s window. Bound the wait so a queued request does not hold the
    // Next.js response open that long. The limiter exposes no cancellation
    // path, so if the grant still resolves after the timeout we release it
    // ourselves rather than leaking a slot.
    const ACQUIRE_TIMEOUT_MS = 10_000
    const acquirePromise = limiter.acquire()
    let timedOut = false
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null
    const timeoutPromise = new Promise<AiRateLimiterPermit>((resolve) => {
      timeoutHandle = setTimeout(() => {
        timedOut = true
        resolve({ proceed: false })
      }, ACQUIRE_TIMEOUT_MS)
    })
    // The 10s guard only needs to exist while the race is unsettled. Without the
    // clear, every request where acquire() wins leaves a live timer holding the
    // request closure for another 10s. Clearing a timer that already fired is a
    // no-op, so this is correct on both outcomes and cannot desync `timedOut`
    // from which promise actually won.
    let permit: AiRateLimiterPermit
    try {
      permit = await Promise.race([acquirePromise, timeoutPromise])
    } finally {
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle)
        timeoutHandle = null
      }
    }

    if (timedOut) {
      acquirePromise
        .then((p) => {
          if (p.proceed && p.slotToken) limiter.release(p.slotToken)
        })
        .catch(() => {})
      return fallbackJson(fallbackInput, 'timeout: rate limiter queue was full')
    }

    if (!permit.proceed) {
      return fallbackJson(fallbackInput)
    }

    if (permit.delayMs && permit.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, permit.delayMs))
    }

    try {
      const geminiBody = {
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            parts: [{ text: `${carInfo}` + "\n\n" + `${userGoal}` }],
            role: 'user',
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }

      let lastErrorStatus: number | undefined

      for (const model of FALLBACK_MODELS) {
        // Fix 6: a hung provider must not hang the request. Per-model so a slow,
        //   but-alive model does not starve the next model in the chain.
        const result = await callGemini(apiKey, model, geminiBody, AbortSignal.timeout(30_000))

        if (result.ok && result.text) {
          const tune = parseTuneFromText(result.text)
          return NextResponse.json({ response: result.text, model, source: 'ai', tune })
        }

        lastErrorStatus = result.status

        // Fix 1: 401/403 are terminal auth failures. Retrying the same chain
        // would just burn paid calls. 404/400 keep continuing (model does not
        // exist / bad request shape) so trying the next model is correct.
        if (result.status === 401 || result.status === 403) {
          console.error(`Gemini auth failure (${result.status}) for ${model}:`, result.errorText)
          return fallbackJson(fallbackInput, 'auth: Gemini rejected the API key')
        }

        if (result.status === 429) {
          // Fix 2: retryAfterMs only exists after the provider call, which is
          // after acquire() already resolved. Consume it locally here and arm
          // the limiter for *subsequent* requests via markRateLimited.
          const retryAfterMs = parseRetryAfterMs(result.errorText)

          limiter.markRateLimited(retryAfterMs)
          return fallbackJson(fallbackInput)
        }

        if (result.status === 404 || result.status === 400) {
          continue
        }
      }

      console.error('All Gemini models failed. Last status:', lastErrorStatus)
      return fallbackJson(fallbackInput)
    } finally {
      // Fix 3: pass the permit token so release is per-request rather than
      // popping an arbitrary outstanding grant.
      limiter.release(permit.slotToken)
    }
  } catch {
    return fallbackJson(fallbackInput)
  }
}

export const POST = withRateLimit(aiTuneHandler as any) as any

