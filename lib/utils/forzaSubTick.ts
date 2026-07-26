/**
 * lib/utils/forzaSubTick.ts
 *
 * Forza Horizon 5 & 6 Sub-Tick Quantization Mathematics & Utilities
 *
 * The in-game paint UI displays HSB sliders as two-decimal-place values (0.00 to 1.00),
 * operating on a discrete 200-step integer grid (intervals of 0.005).
 * - Left Tick (L): Exact hundredth decimal (e.g. 0.54L = 0.540).
 * - Right Tick (R): Hundredth plus a 0.005 offset (e.g. 0.54R = 0.545).
 */

export interface SubTickDetails {
  step: number // 0..200 integer step
  uiVal: number // 0.00..1.00 rounded UI decimal
  tick: 'L' | 'R'
  subTickStr: string // e.g. "0.54L" or "0.54R"
  exactVal: number // 0.000..1.000 actual floating point value
  instruction: string // Controller instruction text
}

/**
 * Converts a normalized 0..1 float value into Forza Horizon Sub-Tick details.
 */
export function getSubTickDetails(val?: number | null): SubTickDetails {
  if (val === undefined || val === null || isNaN(val)) {
    return {
      step: 0,
      uiVal: 0,
      tick: 'L',
      subTickStr: '0.00L',
      exactVal: 0,
      instruction: 'Set slider to 0.00',
    }
  }

  const clamped = Math.max(0, Math.min(1, val))
  const step = Math.round(200 * clamped)
  const uiVal = Math.floor(step / 2) / 100
  const tick: 'L' | 'R' = step % 2 === 0 ? 'L' : 'R'
  const subTickStr = `${uiVal.toFixed(2)}${tick}`
  const exactVal = step * 0.005

  const instruction =
    tick === 'L'
      ? `Set slider to ${uiVal.toFixed(2)}`
      : `Set slider to ${uiVal.toFixed(2)}, then nudge 1 tick RIGHT`

  return {
    step,
    uiVal,
    tick,
    subTickStr,
    exactVal,
    instruction,
  }
}

/**
 * Fast helper to format a single 0..1 float into Forza Sub-Tick notation ("0.26L" or "0.32R").
 */
export function formatSubTick(val?: number | null): string {
  return getSubTickDetails(val).subTickStr
}

export interface FormattedHSBSubTick {
  h: string
  s: string
  b: string
  formatted: string
  hDetails: SubTickDetails
  sDetails: SubTickDetails
  bDetails: SubTickDetails
}

/**
 * Formats an HSB color object ({ h, s, b }) into Forza Sub-Tick string representations.
 */
export function formatHSBSubTick(hsb?: { h: number; s: number; b: number } | null): FormattedHSBSubTick {
  const hDetails = getSubTickDetails(hsb?.h)
  const sDetails = getSubTickDetails(hsb?.s)
  const bDetails = getSubTickDetails(hsb?.b)

  return {
    h: hDetails.subTickStr,
    s: sDetails.subTickStr,
    b: bDetails.subTickStr,
    formatted: `H:${hDetails.subTickStr} S:${sDetails.subTickStr} B:${bDetails.subTickStr}`,
    hDetails,
    sDetails,
    bDetails,
  }
}
