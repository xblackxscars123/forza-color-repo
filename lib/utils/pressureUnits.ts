/**
 * Pressure unit conversion for TuneForge and the telemetry/diagnostic dashboards.
 *
 * This module is the CANONICAL source of truth for both pressure domains used in
 * this repo. Two DISTINCT domains share a physical unit, so they are kept
 * separate here even though both are bar <-> psi:
 *
 *   1. TIRE pressure  - psiToBar / barToPsi. Consumed by
 *      lib/utils/tune-engine.ts (the Tires page pressure column),
 *      app/tuneforge/components/TirePresetSelector.tsx and
 *      app/tuneforge/page.tsx.
 *   2. BOOST pressure - barToBoostPsi / boostPsiToBar. Consumed by
 *      components/diagnostic-lab/DiagnosticLabDashboard.tsx and
 *      components/telemetry/TelemetryDashboard.js.
 *
 * They are numerically the same unit but SEMANTICALLY different measurements:
 * tire pressure is an absolute reading in the 1.5-2.2 bar range, boost is a
 * gauge reading that is legitimately NEGATIVE (engine vacuum / antilag cars
 * read below 0 bar). Keeping separate names stops a tire-pressure constant from
 * being used to read boost, and vice versa.
 *
 * Exact conversions:
 *   1 psi = 0.0689476 bar   (bar is the SI unit; psi is pound-force per sq inch)
 *   1 bar = 14.503773773 psi
 *
 * PSI_TO_BAR is the repo canonical rounded factor and is the one used
 * everywhere. BAR_TO_PSI is defined as its EXACT RECIPROCAL rather than as an
 * independently typed literal, so barToPsi(psiToBar(x)) round-trips with no
 * float drift. It resolves to 14.5037681..., not the physically exact
 * 14.5037738: 3.9e-7 relative, four orders of magnitude below the 1-decimal
 * psi display used everywhere in this repo. Reciprocal-ness is worth more than
 * the 6th digit.
 *
 * Both domains are pure LINEAR conversions. They do not clamp, and they do not
 * reject negative input: a boost gauge legitimately renders -0.15 bar, and
 * clamping inside a unit converter would silently hide that from callers.
 * Callers that want a range (a gauge bar width, a pressure slider) should clamp
 * at the display site, which is what the existing dashboards already do.
 * Non-finite input (NaN, +/-Infinity) propagates as NaN / Infinity rather than
 * throwing, so the formatters below can render a placeholder.
 *
 * See lib/utils/springUnits.ts for the sibling unit-conversion module, which
 * follows the same conventions (named factor constants, thin pure functions, a
 * format* display helper, and a default export object).
 */

/**
 * Bar expressed per psi: multiply a psi reading by this to get bar.
 * This is the CANONICAL factor for this repo, 1 psi = 0.0689476 bar.
 * Direction: psi -> bar. Do NOT use it to convert bar to psi.
 */
export const PSI_TO_BAR = 0.0689476

/**
 * Reciprocal of PSI_TO_BAR. This is the bar -> psi scale factor,
 * NOT a psi -> bar multiplier: converting psi to bar means multiplying
 * by PSI_TO_BAR (0.0689476), not by this constant. Resolves to
 * 14.5037681 psi per bar. Defined as a reciprocal so the two directions
 * round-trip exactly.
 */
export const BAR_TO_PSI = 1 / PSI_TO_BAR

/**
 * Boost-pressure spelling of BAR_TO_PSI, kept separate from the tire-pressure
 * constant so the two measurement domains cannot be confused. Same value, same
 * direction: bar -> psi. Boost is a gauge reading and may be negative.
 */
export const BAR_TO_BOOST_PSI = BAR_TO_PSI

/** Reciprocal of BAR_TO_BOOST_PSI. Direction: boost psi -> bar. */
export const BOOST_PSI_TO_BAR = PSI_TO_BAR

/** Pressure units supported for TIRE pressure. */
export type PressureUnit = 'psi' | 'bar'

/** Decimal places each tire-pressure unit is displayed at in this repo. */
export const PRESSURE_DECIMALS: Record<PressureUnit, number> = { psi: 1, bar: 2 }

/** Convert a TIRE pressure reading in psi to bar. Linear, unrounded, sign-preserving. */
export function psiToBar(psi: number): number {
  return psi * PSI_TO_BAR
}

/** Convert a TIRE pressure reading in bar to psi. Linear, unrounded, sign-preserving. */
export function barToPsi(bar: number): number {
  return bar * BAR_TO_PSI
}

/** Convert a BOOST gauge reading in bar to psi. Linear, unrounded, negative-safe. */
export function barToBoostPsi(bar: number): number {
  return bar * BAR_TO_BOOST_PSI
}

/** Convert a BOOST reading in psi back to bar. Linear, unrounded, negative-safe. */
export function boostPsiToBar(psi: number): number {
  return psi * BOOST_PSI_TO_BAR
}

/**
 * Convert a TIRE pressure between the two supported units, so callers holding a
 * value tagged with its unit do not need to branch. from === to is identity.
 */
export function convertPressure(value: number, from: PressureUnit, to: PressureUnit): number {
  if (from === to) return value
  return from === 'psi' ? psiToBar(value) : barToPsi(value)
}

/**
 * Render a stored TIRE pressure for display, e.g. "1.83" / "26.5".
 *
 * `psi` is always the SOURCE reading and `unit` is the DISPLAY unit: this repo
 * stores every tire pressure in psi (tune presets, the tune state) and converts
 * only at the point of display, so the parameter order matches the call sites.
 * A non-finite reading renders "--".
 */
export function formatTirePressure(psi: number, unit: PressureUnit): string {
  if (!Number.isFinite(psi)) return '--'
  return convertPressure(psi, 'psi', unit).toFixed(PRESSURE_DECIMALS[unit])
}

/** As formatTirePressure, with the unit suffix, e.g. "1.83 bar" / "26.5 psi". A non-finite reading renders "--". */
export function formatTirePressureWithUnit(psi: number, unit: PressureUnit): string {
  if (!Number.isFinite(psi)) return '--'
  return `${formatTirePressure(psi, unit)} ${unit}`
}

/** Render a BOOST gauge reading (bar) as psi at one decimal, e.g. "20.3". Non-finite input renders "--". */
export function formatBoostPsi(bar: number): string {
  if (!Number.isFinite(bar)) return '--'
  return barToBoostPsi(bar).toFixed(1)
}

export default {
  PSI_TO_BAR,
  BAR_TO_PSI,
  BAR_TO_BOOST_PSI,
  BOOST_PSI_TO_BAR,
  PRESSURE_DECIMALS,
  psiToBar,
  barToPsi,
  barToBoostPsi,
  boostPsiToBar,
  convertPressure,
  formatTirePressure,
  formatTirePressureWithUnit,
  formatBoostPsi,
}