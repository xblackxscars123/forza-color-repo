/**
 * suspensionTravel.ts -- self-contained suspension travel / bump-stop maths.
 *
 * ── SPRING-RATE DISPLAY CONVENTION (see lib/utils/springUnits.ts) ────────────
 * Forza Horizon 6 labels spring rates that are really PER CENTIMETRE as if they
 * were PER MILLIMETRE, but ONLY in the `n/mm` and `kgf/mm` display units
 * (tune-engine.ts:199-206). `lbs/in` is a correct, uninflated imperial display.
 * The engine also warns at tune-engine.ts:251-255 that TRUE physics spring rate
 * must never be read back out of the displayed number -- it must be re-derived
 * as
 *
 *     k = m * (2*pi*f)^2      [N/m]
 *
 * from corner mass and wheel frequency.
 *
 * This module consumes SI spring rates (N/m) everywhere. Display strings are
 * converted to N/m by the CANONICAL parser `parseSpringDisplayToNm` in
 * lib/utils/springUnits.ts, so no caller has to remember whether it is looking
 * at a display value or a physics value. Inverting each calcSpring branch
 * (tune-engine.ts:201-207) to recover the true k (N/m) from the display value D:
 *
 *   - `lbs/in`  : D = k / 175.127        -> k = value * 175.126835      N/m
 *   - `n/mm`    : D = (k / 1000) * 10    -> k = value * 100             N/m
 *   - `kgf/mm`  : D = (k / 9806.65) * 10 -> k = value * 100 * 9.80665   N/m
 *
 * The 10x metric inflation is ALREADY BAKED INTO D by the engine (D is really
 * N/cm and kgf/cm), and the shorter inverses above cancel it. Do NOT reason from
 * `the display is inflated, so multiply by 10` and apply that blanket factor again
 * on top of D -- that reads every `n/mm` and `kgf/mm` spring 10x too stiff, which is the
 * mistake that shipped twice. There is no blanket rule: the 10x is undone per unit and
 * only the two metric display strings ever carry it. `lbs/in` is 1:1.
 *
 * Ride height is stored by the engine in centimetres internally and rendered as
 * `${cm} cm` or `${in} in`.
 */

import { parseSpringDisplayToNm } from './springUnits'

export const G_ACCEL_MS2 = 9.80665

/** lb -> kg */
export const LB_TO_KG = 0.45359237

/** Fraction of the lateral load increment carried by roll stiffness (see dynamicTravelMm). */
export const ROLL_STIFFNESS_FRACTION = 0.6

/** Default bump-stop gap, mm. */
export const DEFAULT_BUMP_STOP_GAP_MM = 25

/** Default lateral-g sweep for the travel table. */
export const DEFAULT_G_STEPS: number[] = [0, 0.5, 1, 1.5, 2, 2.5, 3]

/**
 * Assumed total usable suspension travel (bump-stop face to bump-stop face) in
 * mm. Not derivable from the Springs page, so it is a fixed street-car value
 * and is exported so callers can see what the warnings are measured against.
 */
export const TOTAL_TRAVEL_MM = 100

/** Remaining travel below which a corner is considered thin / bottoming out. */
export const MIN_REMAINING_MM = 25

/** At or below this lateral g, a bottom-out is a hard setup problem (danger). */
export const DANGER_G_THRESHOLD = 1.5

export interface SuspensionInput {
  /** Corner mass, kg (one corner, sprung + unsprung share). */
  cornerMassKg: number
  /** TRUE vertical spring rate, N/m. 10x display values must already be corrected. */
  springRateNm: number
  /** Static ride height, metres. Informational for the travel maths (sag dominates). */
  rideHeightM: number
  /** Wheelbase, metres. Informational / available for roll geometry. */
  wheelbaseM: number
  /** Optional track width, metres. */
  trackWidthM?: number
  /** Bump-stop free gap, mm. Defaults to DEFAULT_BUMP_STOP_GAP_MM. */
  bumpStopGapMm?: number
}

export interface TravelPoint {
  /** Lateral acceleration, g. */
  g: number
  /** Total vertical travel consumed from free length, mm (sag + lateral). */
  travelMm: number
  /** True once travel exceeds the bump-stop gap. */
  bumpStopEngaged: boolean
}

export interface TravelWarning {
  level: 'ok' | 'warn' | 'danger'
  message: string
}

/**
 * Static sag in mm: the stroke the spring gives up under the corner's own weight.
 *     sag = m*g/k
 */
export function staticSagMm(cornerMassKg: number, springRateNm: number): number {
  if (!(cornerMassKg > 0) || !(springRateNm > 0)) return 0
  return (cornerMassKg * G_ACCEL_MS2 * 1000) / springRateNm
}

/**
 * mm of suspension travel consumed by a lateral load increment of `lateralG` g.
 *
 * ASSUMPTION: only ROLL_STIFFNESS_FRACTION (0.6) of the extra lateral weight
 * transfer is taken up by the springs as vertical stroke; the remainder is
 * handled by tyre deflection and compliance. This mirrors the engine's
 * treatment of aero load (tune-engine.ts:256-260), where not every external
 * force adds inertia or stroke to the sprung corner.
 *
 *     dF = m * g_lat * 0.6 ;  travel = dF / k
 */
export function dynamicTravelMm(
  cornerMassKg: number,
  springRateNm: number,
  lateralG: number
): number {
  if (!(cornerMassKg > 0) || !(springRateNm > 0)) return 0
  const lateralLoadN = cornerMassKg * G_ACCEL_MS2 * Math.abs(lateralG) * ROLL_STIFFNESS_FRACTION
  return (lateralLoadN * 1000) / springRateNm
}

/**
 * Travel used at each lateral-g step, with bump-stop engagement flagged.
 * travel = static sag + dynamic travel; bump stop engages past `bumpStopGapMm`.
 */
export function calculateTravelTable(
  input: SuspensionInput,
  gSteps: number[] = DEFAULT_G_STEPS
): TravelPoint[] {
  const gap = input.bumpStopGapMm ?? DEFAULT_BUMP_STOP_GAP_MM
  const sag = staticSagMm(input.cornerMassKg, input.springRateNm)

  return gSteps.map((g) => {
    const travelMm = sag + dynamicTravelMm(input.cornerMassKg, input.springRateNm, g)
    return {
      g,
      travelMm: Math.round(travelMm * 100) / 100,
      bumpStopEngaged: travelMm > gap,
    }
  })
}

function findValue(values: Array<{ key: string; value: string }>, key: string): string | null {
  if (!Array.isArray(values)) return null
  const hit = values.find((v) => typeof v?.key === 'string' && v.key.trim() === key)
  if (!hit) return null
  const raw = typeof hit.value === 'string' ? hit.value : String(hit.value)
  return raw.trim()
}

/** Pull the leading number out of strings like "12.0 cm", "4.7 in", "88.5 lbs/in". */
function parseLeadingNumber(raw: string): number | null {
  const m = raw.match(/-?\d+(?:\.\d+)?/)
  if (!m) return null
  const n = Number.parseFloat(m[0])
  return Number.isFinite(n) ? n : null
}


/** Ride height in metres from "12.0 cm" / "4.7 in". */
function parseRideHeight(raw: string): number | null {
  const value = parseLeadingNumber(raw)
  if (value === null) return null
  return /\bin\b/i.test(raw) ? value * 0.0254 : value * 0.01
}

/**
 * Build a SuspensionInput from the tune engine's app state plus the rendered
 * tune pages. Uses the FRONT corner (front spring + front ride height) with the
 * front corner mass derived from total weight and front weight distribution.
 * Returns null when the Springs page or its required values are missing.
 */
export function getSuspensionInputFromAppState(
  appState: any,
  tunePages: any
): SuspensionInput | null {
  const springs = tunePages?.Springs
  if (!springs || !Array.isArray(springs.values)) return null

  const frontSpringRaw = findValue(springs.values, 'Front Spring')
  const frontRideRaw = findValue(springs.values, 'Front Ride Height')
  if (frontSpringRaw === null || frontRideRaw === null) return null

  const springRateNm = parseSpringDisplayToNm(frontSpringRaw)
  const rideHeightM = parseRideHeight(frontRideRaw)
  if (springRateNm === null || rideHeightM === null || springRateNm <= 0) return null

  const state = appState ?? {}
  const weightRaw = Number(state.weight)
  if (!Number.isFinite(weightRaw) || weightRaw <= 0) return null
  const totalMassKg = state.units?.weight === 'lbs' ? weightRaw * LB_TO_KG : weightRaw

  const weightDistRaw = Number(state.weightDist)
  const frontPct =
    Number.isFinite(weightDistRaw) && weightDistRaw > 0 && weightDistRaw <= 100
      ? weightDistRaw / 100
      : 0.5
  const cornerMassKg = (totalMassKg * frontPct) / 2

  const wheelbaseRaw = Number(state.wheelbase)
  const wheelbaseM =
    Number.isFinite(wheelbaseRaw) && wheelbaseRaw > 0 ? wheelbaseRaw : 2.5

  const input: SuspensionInput = {
    cornerMassKg,
    springRateNm,
    rideHeightM,
    wheelbaseM,
  }

  const trackRaw = Number(state.trackWidth)
  if (Number.isFinite(trackRaw) && trackRaw > 0) input.trackWidthM = trackRaw

  const gapRaw = Number(state.bumpStopGapMm)
  if (Number.isFinite(gapRaw) && gapRaw > 0) input.bumpStopGapMm = gapRaw

  return input
}

/**
 * Bottom-out / thin-travel warnings derived from a travel table.
 *  - danger: bottomed out (< MIN_REMAINING_MM left) at or below DANGER_G_THRESHOLD g
 *  - warn:   bump stop engaged, or remaining travel thin
 *  - ok:     comfortable margin at every step
 */
export function getTravelWarnings(table: TravelPoint[]): TravelWarning[] {
  if (!Array.isArray(table) || table.length === 0) {
    return [{ level: 'warn', message: 'No suspension travel data to evaluate.' }]
  }

  const warnings: TravelWarning[] = []
  const sorted = [...table].sort((a, b) => a.g - b.g)

  const bottomOut = sorted.filter(
    (p) => TOTAL_TRAVEL_MM - p.travelMm < MIN_REMAINING_MM && p.g <= DANGER_G_THRESHOLD
  )
  if (bottomOut.length > 0) {
    const worst = bottomOut[bottomOut.length - 1]
    warnings.push({
      level: 'danger',
      message: `Bottoms out at ${worst.g.toFixed(1)}g with only ${(
        TOTAL_TRAVEL_MM - worst.travelMm
      ).toFixed(1)}mm of travel left. Soften the spring, drop ride height, or raise the bump-stop gap.`,
    })
  }

  const firstEngaged = sorted.find((p) => p.bumpStopEngaged)
  if (firstEngaged && !warnings.some((w) => w.level === 'danger')) {
    warnings.push({
      level: 'warn',
      message: `Bump stop engaged from ${firstEngaged.g.toFixed(1)}g upward (${firstEngaged.travelMm.toFixed(
        1
      )}mm travel). Soften the spring or lower the bump-stop gap if the car skips over kerbs.`,
    })
  }

  const thin = sorted.filter(
    (p) =>
      !p.bumpStopEngaged &&
      TOTAL_TRAVEL_MM - p.travelMm < MIN_REMAINING_MM * 2 &&
      p.g >= DANGER_G_THRESHOLD
  )
  if (thin.length > 0) {
    const worst = thin[thin.length - 1]
    warnings.push({
      level: 'warn',
      message: `Thin travel margin by ${worst.g.toFixed(1)}g (${(
        TOTAL_TRAVEL_MM - worst.travelMm
      ).toFixed(1)}mm remaining). Expect a firm, skittly edge over kerbs.`,
    })
  }

  if (warnings.length === 0) {
    const maxG = sorted[sorted.length - 1]
    warnings.push({
      level: 'ok',
      message: `Healthy travel budget: ${maxG.travelMm.toFixed(
        1
      )}mm used at ${maxG.g.toFixed(1)}g with the bump stop still clear.`,
    })
  }

  return warnings
}

export default {
  staticSagMm,
  dynamicTravelMm,
  calculateTravelTable,
  getSuspensionInputFromAppState,
  getTravelWarnings,
  G_ACCEL_MS2,
  LB_TO_KG,
  ROLL_STIFFNESS_FRACTION,
  DEFAULT_BUMP_STOP_GAP_MM,
  DEFAULT_G_STEPS,
  TOTAL_TRAVEL_MM,
  MIN_REMAINING_MM,
  DANGER_G_THRESHOLD,
}
