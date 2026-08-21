/**
 * tuneLimits.ts — canonical Forza Horizon 5 tuning parameter slider ranges
 * and clamping helpers.
 *
 * Every value a tune generator emits must be enterable in-game. These are the
 * in-game slider limits (verified against the FH5 tuning reference used across
 * this app — see the AI Tuning SYSTEM_PROMPT in app/api/tuneforge/ai-tune/route.ts
 * and FORZA_TUNING_GUIDE_COMPLETE.md). They are shared by the TuneForge page and
 * the standalone fh5/fh6 calculators so tunes can never escape their valid ranges.
 */
export interface TuneLimits {
  tirePressure: readonly [number, number] // PSI
  camber: readonly [number, number] // degrees (0 = neutral)
  toe: readonly [number, number] // degrees
  caster: readonly [number, number] // degrees
  springsLbIn: readonly [number, number] // lbf/in
  rideHeightCm: readonly [number, number] // cm
  arb: readonly [number, number]
  damping: readonly [number, number]
  differential: readonly [number, number] // %
  finalDrive: readonly [number, number]
  gearRatio: readonly [number, number]
  aero: readonly [number, number] // downforce units
  brakeBalance: readonly [number, number] // slider position (0-100); actual front% = 100 - value
  brakePressure: readonly [number, number] // %
}

/** Canonical in-game slider ranges covering FH5 + FH6. */
export const TUNE_LIMITS: TuneLimits = {
  tirePressure: [15, 50],
  camber: [-5, 0],
  toe: [-5, 5],
  caster: [1, 7],
  springsLbIn: [50, 2000],
  rideHeightCm: [4, 15],
  arb: [1, 65],
  damping: [1, 20],
  differential: [0, 100],
  finalDrive: [2, 6],
  gearRatio: [0.4, 6],
  aero: [100, 500],
  brakeBalance: [0, 100],
  brakePressure: [0, 200],
}

/** Clamp a number into a [min,max] range (NaN-safe: defaults to the min). */
export function clampValue(v: number, range: readonly [number, number]): number {
  if (!Number.isFinite(v)) return range[0]
  return Math.max(range[0], Math.min(range[1], v))
}

/** Round to dp decimal places (default 1). */
export function round(v: number, dp = 1): number {
  return parseFloat(v.toFixed(dp))
}

/** Brake balance helpers — stored value is the slider position (0-100).
 *  Actual front bias % = 100 - sliderValue
 *  Slider position = 100 - frontBias%
 */
export function brakeBalanceToFrontBias(sliderValue: number): number {
  return Math.round(100 - sliderValue)
}

export function frontBiasToBrakeBalance(frontBias: number): number {
  return Math.round(100 - frontBias)
}

type LimitKey = keyof TuneLimits

/**
 * Map a tuning "slot" label to a limit key. Order matters — more specific
 * matchers come first so "brake-balance" isn't caught by a generic "brake".
 */
const SLOT_LIMITS: Array<{ re: RegExp; key: LimitKey }> = [
  { re: /final.?drive/i, key: 'finalDrive' },
  { re: /ride.?height/i, key: 'rideHeightCm' },
  { re: /brake.?balance/i, key: 'brakeBalance' },
  { re: /brake.?pressure/i, key: 'brakePressure' },
  { re: /tire.?pressure|pressure/i, key: 'tirePressure' },
  { re: /camber/i, key: 'camber' },
  { re: /caster/i, key: 'caster' },
  { re: /toe/i, key: 'toe' },
  { re: /spring/i, key: 'springsLbIn' },
  { re: /arb|anti.?roll/i, key: 'arb' },
  { re: /damping|rebound|bump/i, key: 'damping' },
  { re: /diff/i, key: 'differential' },
  { re: /gear/i, key: 'gearRatio' },
  { re: /aero|downforce/i, key: 'aero' },
]

/**
 * Clamp a flat tune record (e.g. the output of the fh5/fh6 calculators, keyed
 * like "tire-pressure-front", "spring-rate-front", "differential-rear-accel").
 * The calculators only emit numbers, so the record type is preserved as a
 * numeric map; non-numeric values are passed through unchanged at runtime.
 */
export function clampTuneRecord(record: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const key of Object.keys(record)) {
    const raw = record[key]
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      out[key] = raw
      continue
    }
    let value = raw
    for (const mapping of SLOT_LIMITS) {
      if (mapping.re.test(key)) {
        value = clampValue(value, TUNE_LIMITS[mapping.key])
        break
      }
    }
    out[key] = value
  }
  return out
}
