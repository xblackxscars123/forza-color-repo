// ─── BALANCE READOUT ─────────────────────────────────────────────────────────
// Mechanical and aero balance scoring for TuneForge.
//
// Every bias value produced here is normalised to -100 .. +100 where:
//
//   negative = front biased (understeer-prone)
//   positive = rear biased (oversteer-prone)
//   zero     = neutral 50/50 balance
//
// Mechanical balance is derived from spring rate roll stiffness, anti-roll bar
// roll stiffness and static weight distribution. Aero balance is derived from
// the front/rear downforce split, amplified by the aerodynamic v^2 term.

export const BIAS_MIN = -100
export const BIAS_MAX = 100

// Green / amber / red band edges, symmetric around zero.
export const BIAS_GREEN_LIMIT = 10
export const BIAS_AMBER_LIMIT = 30

// Reference deviations that each mechanical term maps to a full 100-point swing.
const SPRING_REF_DEV = 0.25
const ARB_REF_DEV = 0.5
const WEIGHT_REF_DEV = 10

// Relative weight of each mechanical term inside the mechanical score.
const SPRING_WEIGHT = 0.4
const ARB_WEIGHT = 0.3
const WEIGHT_WEIGHT = 0.3

// Speed (km/h) at which aero bias is scored at face value.
const AERO_REF_SPEED = 200
const AERO_MAX_GAIN = 3

export type BalanceColor = 'var(--tl-green)' | 'var(--tl-amber)' | 'var(--tl-red)'

export interface BalanceRecommendation {
  label: string
  color: BalanceColor
  action: string
}

export interface BalanceProfile {
  /** Share of the score taken from the mechanical bias. */
  mechanicalWeight: number
  /** Share of the score taken from the aero bias. */
  aeroWeight: number
  /** Intentional bias offset for the tune type, in index points. */
  targetOffset: number
}

// Circuit tunes run 60/40 mechanical/aero. Other tune types are shifted toward
// whatever dominates their use case: aero on fast and drag setups, mechanical on
// slow and loose-surface setups. Drift and drag carry a small positive target
// because both are run deliberately rear-biased.
export const BALANCE_PROFILES: Record<string, BalanceProfile> = {
  circuit: { mechanicalWeight: 0.6, aeroWeight: 0.4, targetOffset: 0 },
  touge: { mechanicalWeight: 0.85, aeroWeight: 0.15, targetOffset: 0 },
  rally: { mechanicalWeight: 0.85, aeroWeight: 0.15, targetOffset: 0 },
  drift: { mechanicalWeight: 0.8, aeroWeight: 0.2, targetOffset: 12 },
  drag: { mechanicalWeight: 0.25, aeroWeight: 0.75, targetOffset: 8 },
  wangan: { mechanicalWeight: 0.3, aeroWeight: 0.7, targetOffset: 5 },
  rain: { mechanicalWeight: 0.75, aeroWeight: 0.25, targetOffset: 0 },
  general: { mechanicalWeight: 0.6, aeroWeight: 0.4, targetOffset: 0 }
}

// TuneForge uses mode ids (Race, Touge, Wangan, ...) while tune-engine exports
// track-type names (Circuit, ...). Both normalise to the same profile keys.
const TUNE_TYPE_ALIASES: Record<string, string> = {
  race: 'circuit',
  circuit: 'circuit',
  track: 'circuit',
  touge: 'touge',
  mountain: 'touge',
  rally: 'rally',
  dirt: 'rally',
  drift: 'drift',
  drag: 'drag',
  wangan: 'wangan',
  highway: 'wangan',
  rain: 'rain',
  wet: 'rain',
  general: 'general',
  default: 'general'
}

export const DEFAULT_BALANCE_PROFILE = BALANCE_PROFILES.general

function finite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback
}

function nonNegative(value: number): number {
  return Math.max(0, finite(value))
}

export function clampBias(value: number): number {
  return Math.max(BIAS_MIN, Math.min(BIAS_MAX, finite(value)))
}

/**
 * Signed deviation of rear relative to front, normalised by the pair mean.
 * Returns 0 when the mean is zero so a single-sided tune cannot produce NaN.
 */
function pairDeviation(front: number, rear: number): number {
  const f = nonNegative(front)
  const r = nonNegative(rear)
  const mean = (f + r) / 2
  if (mean <= 0) return 0
  return (r - f) / mean
}

function scaledTerm(deviation: number, reference: number): number {
  if (reference <= 0) return 0
  return (deviation / reference) * 100
}

/**
 * Mechanical balance from spring rates, anti-roll bars and weight distribution.
 *
 * A stiffer rear (springs or bar) loads the rear tires harder and rotates the
 * car more, so rear-relative stiffness produces a positive (rear) bias.
 * Front-biased static weight distribution produces a negative bias.
 */
export function calculateMechanicalBalance(
  frontSpring: number,
  rearSpring: number,
  frontARB: number,
  rearARB: number,
  frontWeightPct: number
): number {
  const springTerm = scaledTerm(pairDeviation(frontSpring, rearSpring), SPRING_REF_DEV)
  const arbTerm = scaledTerm(pairDeviation(frontARB, rearARB), ARB_REF_DEV)
  const weight = finite(frontWeightPct, 50)
  const weightTerm = scaledTerm(50 - weight, WEIGHT_REF_DEV)

  return clampBias(
    SPRING_WEIGHT * springTerm + ARB_WEIGHT * arbTerm + WEIGHT_WEIGHT * weightTerm
  )
}

/**
 * Aero balance from the front/rear downforce split at a given speed.
 *
 * The split is a share, so only the ratio matters: kg and lbs give the same
 * result. Speed enters through the v^2 aerodynamic term: at rest the bias is
 * zero, and it saturates at AERO_MAX_GAIN times the static split.
 */
export function calculateAeroBalance(
  frontDownforce: number,
  rearDownforce: number,
  speedKmh: number
): number {
  const front = nonNegative(frontDownforce)
  const rear = nonNegative(rearDownforce)
  const total = front + rear
  if (total <= 0) return 0

  const frontShare = front / total
  const shareBias = (frontShare - 0.5) * 2
  if (shareBias === 0) return 0

  const speed = nonNegative(speedKmh)
  const gain = Math.min(AERO_MAX_GAIN, (speed / AERO_REF_SPEED) ** 2)

  return clampBias(shareBias * 100 * gain)
}

/** Normalises a tune-mode id or track-type name to a balance profile key. */
export function resolveBalanceProfileKey(tuneType: string | null | undefined): string {
  const raw = String(tuneType ?? '')
    .trim()
    .toLowerCase()
  if (!raw) return 'general'
  if (raw in BALANCE_PROFILES) return raw
  const alias = TUNE_TYPE_ALIASES[raw]
  return alias ?? 'general'
}

export function getBalanceProfile(tuneType: string | null | undefined): BalanceProfile {
  return BALANCE_PROFILES[resolveBalanceProfileKey(tuneType)]
}

/**
 * Weighted mechanical/aero balance index, clamped to -100 .. +100.
 * Circuit tunes use a 60/40 mechanical/aero weighting; other tune types are
 * reweighted through getBalanceProfile().
 */
export function calculateBalanceIndex(
  mechanicalBias: number,
  aeroBias: number,
  tuneType: string
): number {
  const profile = getBalanceProfile(tuneType)
  const mech = clampBias(mechanicalBias)
  const aero = clampBias(aeroBias)

  const weighted = profile.mechanicalWeight * mech + profile.aeroWeight * aero

  return clampBias(weighted + profile.targetOffset)
}

/** Green inside +/-10, amber out to +/-30, red beyond. */
export function getBalanceColor(balanceIndex: number): BalanceColor {
  const magnitude = Math.abs(finite(balanceIndex))
  if (magnitude <= BIAS_GREEN_LIMIT) return 'var(--tl-green)'
  if (magnitude <= BIAS_AMBER_LIMIT) return 'var(--tl-amber)'
  return 'var(--tl-red)'
}

function describe(value: number): string {
  const v = finite(value)
  if (Math.abs(v) < 0.5) return 'Neutral'
  return v < 0 ? `Front ${Math.abs(Math.round(v))}` : `Rear ${Math.round(v)}`
}

/**
 * Recommendation label, colour and corrective action for a balance index.
 * Actions are phrased as setup changes consistent with the TuneForge page tips.
 */
export function getBalanceRecommendation(balanceIndex: number): BalanceRecommendation {
  const index = clampBias(balanceIndex)
  const color = getBalanceColor(index)
  const magnitude = Math.abs(index)

  if (magnitude <= BIAS_GREEN_LIMIT) {
    return {
      label: 'Balanced',
      color,
      action: 'Setup is neutral. Keep it and focus on tires and driver inputs.'
    }
  }

  if (index < 0) {
    return {
      label: `${describe(index)} Biased`,
      color,
      action:
        magnitude > BIAS_AMBER_LIMIT
          ? 'Heavy understeer: soften the front ARB, stiffen the rear ARB, then add front downforce.'
          : 'Slight understeer: soften the front ARB a click or add a little front downforce.'
    }
  }

  return {
    label: `${describe(index)} Biased`,
    color,
    action:
      magnitude > BIAS_AMBER_LIMIT
        ? 'Heavy oversteer: stiffen the front ARB, soften the rear ARB, then reduce rear downforce.'
        : 'Slight oversteer: stiffen the front ARB a click or trim rear downforce.'
  }
}