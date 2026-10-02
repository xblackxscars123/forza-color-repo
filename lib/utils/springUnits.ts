/**
 * Spring-rate unit conversion for TuneForge.
 *
 * This module is the CANONICAL source of truth for turning a FH6 `Springs` page
 * display string into a physical spring rate. `parseSpringDisplayToNm` is the
 * single place the display correction lives; lib/utils/suspensionTravel.ts and
 * app/tuneforge/components/SuspensionTravelChart.tsx both consume it.
 *
 * FH6 DISPLAY CONVENTION (the calcSpring helper, lib/utils/tune-engine.ts:201-207):
 *
 *     if (sUnit === 'lbs/in') return +(k / 175.127).toFixed(1)
 *     if (sUnit === 'n/mm')   return +((k / 1000) * 10).toFixed(1)
 *     if (sUnit === 'kgf/mm') return +((k / 9806.65) * 10).toFixed(2)
 *
 * ONLY the two metric strings are 10x inflated, because the game labels
 * per-centimetre rates as per-millimetre. `lbs/in` is a plain, CORRECT imperial
 * conversion of the true SI rate and must NOT be corrected. Inverting each
 * engine branch to recover the true k (N/m) from the display value D:
 *
 *   - `lbs/in` : D = k / 175.127          -> k = D * 175.126835  N/m   (1:1)
 *   - `n/mm`   : D = (k / 1000) * 10      -> k = D * 100         N/m
 *   - `kgf/mm` : D = (k / 9806.65) * 10   -> k = D * 980.665     N/m
 *
 * The 10x is ALREADY BAKED INTO D, so the parser must NOT divide the metric
 * branches down by 10 as a separate step: the exact inverse of `(k/1000)*10` is
 * `D * 100`, and of `(k/9806.65)*10` is `D * 980.665` (= `D * 100 * 9.80665`).
 * Adding another factor of 10 there reads every metric spring 10x too stiff.
 *
 * An earlier version of this file applied a blanket "divide by 10 FIRST" to
 * every unit, which read every `lbs/in` spring 10x too soft. A later version
 * re-applied the 10x on top of the already-inflated metric display, which read
 * every `kgf/mm` and `N/mm` spring 10x too stiff. There is no blanket rule: the
 * 10x is undone per unit, and only the two metric display strings carry it.
 * See tune-engine.ts:199-206.
 *
 * Exact conversions:
 *   1 kgf/mm = 55.997 lb/in
 *   1 kgf/mm = 9.80665 N/mm
 */

/** Pound-force per inch expressed in kilogram-force per millimeter. */
export const LB_PER_IN_TO_KGF_PER_MM = 55.997

/**
 * Reciprocal of LB_PER_IN_TO_KGF_PER_MM. This is the lb/in -> kgf/mm scale factor,
 * NOT a kgf/mm -> lb/in multiplier: converting kgf/mm to lb/in means multiplying
 * by LB_PER_IN_TO_KGF_PER_MM (55.997), not by this constant.
 */
export const KGF_PER_MM_TO_LB_PER_IN = 1 / 55.997

/** Kilogram-force per millimeter expressed in newton per millimeter. */
export const KGF_PER_MM_TO_N_PER_MM = 9.80665

/** Newton per millimeter expressed in kilogram-force per millimeter. */
export const N_PER_MM_TO_KGF_PER_MM = 1 / 9.80665

/** Pound-force per inch expressed in newton per metre. */
export const LBF_PER_IN_TO_N_PER_M = 175.126835

/** Spring-rate units supported by TuneForge. */
export type SpringUnit = 'lbs/in' | 'kgf/mm' | 'N/mm'

/** Convert a spring rate in lb/in to kgf/mm. */
export function lbPerInToKgfPerMm(value: number): number {
  return value / LB_PER_IN_TO_KGF_PER_MM
}

/** Convert a spring rate in kgf/mm to lb/in. */
export function kgfPerMmToLbPerIn(value: number): number {
  return value * LB_PER_IN_TO_KGF_PER_MM
}

/** Convert a spring rate in kgf/mm to N/mm. */
export function kgfPerMmToNPerMm(value: number): number {
  return value * KGF_PER_MM_TO_N_PER_MM
}

/** Convert a spring rate in N/mm to kgf/mm. */
export function nPerMmToKgfPerMm(value: number): number {
  return value * N_PER_MM_TO_KGF_PER_MM
}

/** Convert a spring rate in lb/in to N/mm. */
export function lbPerInToNPerMm(value: number): number {
  return lbPerInToKgfPerMm(value) * KGF_PER_MM_TO_N_PER_MM
}

/** Convert a spring rate in N/mm to lb/in. */
export function nPerMmToLbPerIn(value: number): number {
  return kgfPerMmToLbPerIn(nPerMmToKgfPerMm(value))
}

/**
 * Convert a spring rate between any two supported units by routing through N/mm,
 * so all six direction pairs work.
 */
export function convertSpringRate(value: number, from: SpringUnit, to: SpringUnit): number {
  if (from === to) return value

  const inNewtonsPerMm =
    from === 'N/mm'
      ? value
      : from === 'kgf/mm'
        ? kgfPerMmToNPerMm(value)
        : lbPerInToNPerMm(value)

  if (to === 'N/mm') return inNewtonsPerMm
  if (to === 'kgf/mm') return nPerMmToKgfPerMm(inNewtonsPerMm)
  return nPerMmToLbPerIn(inNewtonsPerMm)
}

/** Format a spring rate with one decimal and its unit, e.g. `"6.4 kgf/mm"`. */
export function formatSpringRate(value: number, unit: SpringUnit): string {
  return `${value.toFixed(1)} ${unit}`
}

/** Inclusive source range for spring rates, in lb/in. */
export const SOURCE_RANGE_LB_PER_IN = { min: 50, max: 2000 }

/**
 * Per-unit spring rate limits, every entry converted from the single lb/in source
 * range. Matches 'Front Spring' in both lib/utils/tuneLimits.ts and the
 * VALUE_LIMITS map in app/tuneforge/page.tsx
 */
export const SPRING_LIMITS: Record<SpringUnit, { min: number; max: number }> = {
  'lbs/in': { ...SOURCE_RANGE_LB_PER_IN },
  'kgf/mm': {
    min: lbPerInToKgfPerMm(SOURCE_RANGE_LB_PER_IN.min),
    max: lbPerInToKgfPerMm(SOURCE_RANGE_LB_PER_IN.max),
  },
  'N/mm': {
    min: lbPerInToNPerMm(SOURCE_RANGE_LB_PER_IN.min),
    max: lbPerInToNPerMm(SOURCE_RANGE_LB_PER_IN.max),
  },
}

/** Clamp a spring rate into the valid range for the given unit. */
export function clampSpringRate(value: number, unit: SpringUnit): number {
  const limits = SPRING_LIMITS[unit]
  return Math.min(limits.max, Math.max(limits.min, value))
}

/** localStorage key holding the user's preferred spring unit. */
export const SPRING_UNIT_STORAGE_KEY = 'tl_v1_spring_unit'

const DEFAULT_SPRING_UNIT: SpringUnit = 'lbs/in'

function isSpringUnit(value: unknown): value is SpringUnit {
  return value === 'lbs/in' || value === 'kgf/mm' || value === 'N/mm'
}

function resolveStorage(storage?: Storage): Storage | null {
  if (storage) return storage
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** Read the stored spring unit, falling back to `'lbs/in'`. SSR-safe. */
export function readStoredSpringUnit(storage?: Storage): SpringUnit {
  const store = resolveStorage(storage)
  if (!store) return DEFAULT_SPRING_UNIT
  try {
    const raw = store.getItem(SPRING_UNIT_STORAGE_KEY)
    return isSpringUnit(raw) ? raw : DEFAULT_SPRING_UNIT
  } catch {
    return DEFAULT_SPRING_UNIT
  }
}

/** Persist the preferred spring unit. SSR-safe and failure-tolerant. */
export function storeSpringUnit(unit: SpringUnit, storage?: Storage): void {
  const store = resolveStorage(storage)
  if (!store) return
  try {
    store.setItem(SPRING_UNIT_STORAGE_KEY, unit)
  } catch {
    // storage unavailable (quota exceeded, private mode)
  }
}

/**
 * Parse a `Springs` page display string such as `"7.1 kgf/mm"`, `"398.0 lbs/in"`,
 * or `"70.0 N/mm"`. Returns null when the string does not match.
 */
export function parseTuneDisplaySpring(display: string): { value: number; unit: SpringUnit } | null {
  if (typeof display !== 'string') return null
  const match = display.trim().match(/^(-?\d+(?:\.\d+)?)\s*(lbs\/in|kgf\/mm|N\/mm)$/i)
  if (!match) return null
  const value = Number.parseFloat(match[1])
  if (!Number.isFinite(value)) return null
  const unitText = match[2].toLowerCase()
  const unit: SpringUnit = unitText === 'kgf/mm' ? 'kgf/mm' : unitText === 'n/mm' ? 'N/mm' : 'lbs/in'
  return { value, unit }
}

/** Pull the leading number out of strings like "12.0", "4.7 in", "88.5 lbs/in". */
function parseLeadingNumber(raw: string): number | null {
  const m = raw.match(/-?\d+(?:\.\d+)?/)
  if (!m) return null
  const n = Number.parseFloat(m[0])
  return Number.isFinite(n) ? n : null
}

/**
 * CANONICAL parser: a `Springs` page display string to a TRUE SI spring rate in
 * N/m, inverting the engine's per-unit display math (tune-engine.ts:199-206):
 *
 *   - `lbs/in` : D = k / 175.127        -> k = value * 175.126835  N/m
 *   - `n/mm`   : D = (k / 1000) * 10    -> k = value * 100         N/m
 *   - `kgf/mm` : D = (k / 9806.65) * 10 -> k = value * 980.665     N/m
 *
 * The engine's 10x metric inflation is already inside D, so it is cancelled by
 * the shorter inverse above; it must not be applied a second time.
 *
 * `lb/in` (singular, the engine's own `units.springs` default) and `lbf/in` are
 * accepted alongside `lbs/in` and share the imperial factor.
 *
 * A display string with no recognised unit suffix is read as lb/in. Returns null
 * for non-strings, strings with no number, and non-positive rates.
 */
export function parseSpringDisplayToNm(display: string): number | null {
  if (typeof display !== 'string') return null
  const value = parseLeadingNumber(display)
  if (value === null || !(value > 0)) return null

  // `lb/in` is the engine's own default units.springs string (tune-engine.ts:853)
  // and must be matched explicitly, not fall through to the imperial default.
  const unitMatch = display.match(/(lb(?:s|f)?\/in|n\/mm|kgf\/mm)/i)
  const unit = unitMatch ? unitMatch[1].toLowerCase() : 'lbs/in'

  // D = k / 175.127, so k = D * 175.126835 — correct imperial, no 10x involved.
  if (unit === 'lb/in' || unit === 'lbs/in' || unit === 'lbf/in') {
    return value * LBF_PER_IN_TO_N_PER_M
  }
  // Engine emits D = (k / 1000) * 10, so k = D * 100 — the 10x is already baked
  // into D (D is really N/cm), so it must not be multiplied in a second time.
  if (unit === 'n/mm') return value * 100
  // Engine emits D = (k / 9806.65) * 10, so k = D * 980.665 (= 100 * 9.80665) —
  // again the 10x is already baked into D (D is really kgf/cm).
  if (unit === 'kgf/mm') return value * 100 * KGF_PER_MM_TO_N_PER_MM
  return null
}

/**
 * Convert a `Springs` page display string into a true lb/in value.
 * `parseSpringDisplayToNm` already inverts the engine's display math, so the
 * engine's 10x metric inflation is cancelled there; `lb/in` / `lbs/in` pass
 * through unscaled.
 */
export function tuneDisplayToLbPerIn(display: string): number | null {
  const nm = parseSpringDisplayToNm(display)
  return nm === null ? null : nPerMmToLbPerIn(nm / 1000)
}

export default {
  LB_PER_IN_TO_KGF_PER_MM,
  KGF_PER_MM_TO_LB_PER_IN,
  KGF_PER_MM_TO_N_PER_MM,
  N_PER_MM_TO_KGF_PER_MM,
  LBF_PER_IN_TO_N_PER_M,
  lbPerInToKgfPerMm,
  kgfPerMmToLbPerIn,
  kgfPerMmToNPerMm,
  nPerMmToKgfPerMm,
  lbPerInToNPerMm,
  nPerMmToLbPerIn,
  convertSpringRate,
  formatSpringRate,
  SOURCE_RANGE_LB_PER_IN,
  SPRING_LIMITS,
  clampSpringRate,
  SPRING_UNIT_STORAGE_KEY,
  readStoredSpringUnit,
  storeSpringUnit,
  parseTuneDisplaySpring,
  parseSpringDisplayToNm,
  tuneDisplayToLbPerIn,
}