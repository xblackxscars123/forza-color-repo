// transmissionEstimates.ts
// Fallback transmission estimation for TuneForge.
//
// When a car's stock transmission is unknown (e.g. the car database lacks
// transmission data, the player has swapped to a race gearbox, or a new FH6
// car hasn't been added yet) this module yields a realistic, Forza-style
// final drive and gear ratios keyed by drivetrain and Performance Index class.
//
// All outputs stay within the FH6 in-game slider limits (final drive 2.0-6.0,
// gear ratios 0.4-6.0) defined in tuneLimits.ts, so estimates can be fed
// directly into the tune output without post-processing.

import { TUNE_LIMITS } from './tuneLimits'

export type DriveType = 'FWD' | 'RWD' | 'AWD'
export type PIClass = 'D' | 'C' | 'B' | 'A' | 'S1' | 'S2' | 'X'

export interface TransmissionSpec {
  driveType: DriveType
  piClass: PIClass
  gearCount: number
  finalDrive: number
  ratios: number[]
  description: string
}

// --- LIMIT HELPERS ------------------------------------------------------------

const FD_MIN = TUNE_LIMITS.finalDrive[0]
const FD_MAX = TUNE_LIMITS.finalDrive[1]
const RATIO_MIN = TUNE_LIMITS.gearRatio[0]
const RATIO_MAX = TUNE_LIMITS.gearRatio[1]

function clampFinalDrive(v: number): number {
  return Math.max(FD_MIN, Math.min(FD_MAX, v))
}

function clampRatio(v: number): number {
  return Math.max(RATIO_MIN, Math.min(RATIO_MAX, v))
}

function roundRatio(v: number): number {
  return +clampRatio(v).toFixed(2)
}

// --- DESCRIPTION GENERATOR ----------------------------------------------------

const TRANSMISSION_TYPE_LABELS: Record<number, string> = {
  5: '5-speed manual',
  6: '6-speed manual',
  7: '7-speed sequential',
}

const CLASS_LABELS: Record<PIClass, string> = {
  D: 'economy / entry-level',
  C: 'sporty compact',
  B: 'muscle / sport-touring',
  A: 'performance',
  S1: 'track / super-sport',
  S2: 'supercar',
  X: 'hypercar / top-tier',
}

const DRIVE_NOTES: Record<DriveType, string> = {
  FWD: 'taller final drive for torque-steer management',
  RWD: 'balanced setup',
  AWD: 'shorter final drive for launch traction',
}

function describeTransmission(spec: TransmissionSpec): string {
  const typeLabel = TRANSMISSION_TYPE_LABELS[spec.gearCount] ?? `${spec.gearCount}-speed`
  const classLabel = CLASS_LABELS[spec.piClass] ?? 'unknown class'
  const driveNote = DRIVE_NOTES[spec.driveType] ?? 'balanced setup'
  return `${typeLabel}, ${classLabel} (${driveNote})`
}

// --- PRESET TABLE -------------------------------------------------------------
// Realistic Forza Horizon-style transmissions. Each entry's ratios descend from
// 1st (shortest / largest value) through top gear (tallest / smallest value).
// Final drives: FWD runs taller (higher number), AWD shorter (lower number),
// RWD sits in between -- reflecting relative launch grip per drivetrain.
// Gear counts rise with PI class: D/C -> 5-speed, B/A -> 6-speed, S1/S2/X -> 7-speed.
// AWD variants in the B-X range gain a 7th gear for launch flexibility.

interface PresetEntry {
  gearCount: number
  finalDrive: number
  ratios: number[]
}

const PRESETS: Record<string, PresetEntry> = {
  // --- D Class (5-speed, tall final drives) ---
  'FWD-D': { gearCount: 5, finalDrive: 3.83, ratios: [3.16, 1.88, 1.26, 0.95, 0.76] },
  'RWD-D': { gearCount: 5, finalDrive: 3.73, ratios: [3.01, 1.85, 1.26, 0.95, 0.78] },
  'AWD-D': { gearCount: 6, finalDrive: 4.1, ratios: [2.93, 1.94, 1.34, 1.0, 0.78, 0.63] },

  // --- C Class (5-speed) ---
  'FWD-C': { gearCount: 5, finalDrive: 3.64, ratios: [3.07, 1.85, 1.26, 0.95, 0.76] },
  'RWD-C': { gearCount: 5, finalDrive: 3.42, ratios: [3.15, 1.9, 1.3, 0.98, 0.78] },
  'AWD-C': { gearCount: 6, finalDrive: 3.9, ratios: [2.95, 1.92, 1.33, 0.99, 0.77, 0.62] },

  // --- B Class (6-speed) ---
  'FWD-B': { gearCount: 6, finalDrive: 3.55, ratios: [3.13, 1.95, 1.4, 1.07, 0.83, 0.68] },
  'RWD-B': { gearCount: 6, finalDrive: 3.42, ratios: [3.2, 2.0, 1.42, 1.06, 0.82, 0.67] },
  'AWD-B': { gearCount: 6, finalDrive: 3.7, ratios: [3.05, 1.98, 1.39, 1.05, 0.81, 0.66] },

  // --- A Class (6-speed, AWD 7-speed) ---
  'FWD-A': { gearCount: 6, finalDrive: 3.4, ratios: [3.23, 2.05, 1.46, 1.11, 0.86, 0.71] },
  'RWD-A': { gearCount: 6, finalDrive: 3.31, ratios: [3.3, 2.1, 1.48, 1.12, 0.88, 0.72] },
  'AWD-A': { gearCount: 7, finalDrive: 3.35, ratios: [3.0, 1.95, 1.4, 1.05, 0.8, 0.62, 0.49] },

  // --- S1 Class (7-speed, FWD stays 6) ---
  'FWD-S1': { gearCount: 6, finalDrive: 3.2, ratios: [3.35, 2.15, 1.52, 1.16, 0.89, 0.74] },
  'RWD-S1': { gearCount: 7, finalDrive: 3.15, ratios: [3.35, 2.18, 1.55, 1.17, 0.9, 0.7, 0.54] },
  'AWD-S1': { gearCount: 7, finalDrive: 3.2, ratios: [3.15, 2.1, 1.5, 1.15, 0.88, 0.69, 0.54] },

  // --- S2 Class (7-speed) ---
  'FWD-S2': { gearCount: 6, finalDrive: 3.1, ratios: [3.42, 2.2, 1.56, 1.19, 0.91, 0.75] },
  'RWD-S2': { gearCount: 7, finalDrive: 2.95, ratios: [3.6, 2.3, 1.62, 1.2, 0.91, 0.71, 0.56] },
  'AWD-S2': { gearCount: 7, finalDrive: 3.05, ratios: [3.3, 2.15, 1.55, 1.18, 0.9, 0.7, 0.55] },

  // --- X Class (7-speed) ---
  'FWD-X': { gearCount: 6, finalDrive: 3.0, ratios: [3.5, 2.25, 1.6, 1.22, 0.93, 0.76] },
  'RWD-X': { gearCount: 7, finalDrive: 2.8, ratios: [3.75, 2.4, 1.68, 1.25, 0.94, 0.74, 0.59] },
  'AWD-X': { gearCount: 7, finalDrive: 2.9, ratios: [3.4, 2.2, 1.58, 1.2, 0.92, 0.72, 0.57] },
}

// --- FALLBACK FORMULA ---------------------------------------------------------
// Used when a driveType / piClass combination isn't in the preset table.
// Baselines shift progressively with class: lower classes get taller final
// drives and wider ratio spreads; higher classes get shorter final drives and
// tighter, closer ratios for high-revving naturally aspirated / turbo motors.

const CLASS_GEAR_BASELINE: Partial<Record<PIClass, number>> = {
  D: 5,
  C: 5,
  B: 6,
  A: 6,
  S1: 7,
  S2: 7,
  X: 7,
}

const CLASS_FINAL_DRIVE_BASE: Partial<Record<PIClass, number>> = {
  D: 3.85,
  C: 3.65,
  B: 3.5,
  A: 3.35,
  S1: 3.2,
  S2: 3.05,
  X: 2.85,
}

const CLASS_FIRST_GEAR: Partial<Record<PIClass, number>> = {
  D: 3.15,
  C: 3.15,
  B: 3.2,
  A: 3.28,
  S1: 3.4,
  S2: 3.55,
  X: 3.75,
}

const CLASS_TOP_GEAR: Partial<Record<PIClass, number>> = {
  D: 0.76,
  C: 0.76,
  B: 0.68,
  A: 0.72,
  S1: 0.54,
  S2: 0.56,
  X: 0.57,
}

const DRIVE_FD_ADJUST: Record<DriveType, number> = {
  FWD: 0.25,
  RWD: 0.0,
  AWD: -0.2,
}

// --- INPUT NORMALISATION ------------------------------------------------------

const VALID_PI_CLASSES = ['D', 'C', 'B', 'A', 'S1', 'S2', 'X'] as const
const VALID_DRIVE_TYPES = ['FWD', 'RWD', 'AWD'] as const

function normalizeDriveType(driveType: string): DriveType {
  const t = driveType.toUpperCase().replace(/\s/g, '')
  if (VALID_DRIVE_TYPES.includes(t as DriveType)) return t as DriveType
  if (t.includes('ALL') || t.includes('4WD') || t.includes('AWDRIVE')) return 'AWD'
  if (t.includes('FRONT')) return 'FWD'
  if (t.includes('REAR')) return 'RWD'
  return 'RWD'
}

function normalizePIClass(piClass: string): PIClass {
  // Handle numeric PI values (e.g. "800" -> S2)
  const trimmed = piClass.trim().replace(/\s/g, '')
  const numeric = parseInt(trimmed, 10)
  if (!Number.isNaN(numeric) && /^\d+$/.test(trimmed)) {
    if (numeric < 100) return 'D'
    if (numeric < 200) return 'C'
    if (numeric < 350) return 'B'
    if (numeric < 500) return 'A'
    if (numeric < 700) return 'S1'
    if (numeric < 900) return 'S2'
    return 'X'
  }

  const c = trimmed.toUpperCase()
  if (VALID_PI_CLASSES.includes(c as PIClass)) return c as PIClass
  // Fuzzy match partial strings
  if (c.startsWith('S1')) return 'S1'
  if (c.startsWith('S2')) return 'S2'
  return 'B'
}

// --- RATIO RESCALING ----------------------------------------------------------
// Redistribute gear ratios across a target gear count while preserving the
// overall ratio spread (1st gear longest -> top gear shortest). Ratios are
// placed on a geometric progression so steps are evenly spaced in log space,
// matching how close-ratio gearboxes behave.

function rescaleRatios(ratios: number[], targetCount: number): number[] {
  if (targetCount === ratios.length) return [...ratios]
  if (targetCount < 2) return [ratios[0]]

  const first = ratios[0]
  const last = ratios[ratios.length - 1]

  if (targetCount === 2) {
    return [roundRatio(first), roundRatio(last)]
  }

  return Array.from({ length: targetCount }, (_, i) => {
    const t = i / (targetCount - 1)
    return roundRatio(first * Math.pow(last / first, t))
  })
}

// --- CORE LOOKUP --------------------------------------------------------------

/** Look up the preset transmission spec for a normalised drivetrain + PI class. */
function lookupPreset(driveType: DriveType, piClass: PIClass): TransmissionSpec | null {
  const key = `${driveType}-${piClass}`
  const entry = PRESETS[key]
  if (!entry) return null

  const spec: TransmissionSpec = {
    driveType,
    piClass,
    gearCount: entry.gearCount,
    finalDrive: clampFinalDrive(entry.finalDrive),
    ratios: entry.ratios.map(roundRatio),
    description: '',
  }
  spec.description = describeTransmission(spec)
  return spec
}

/** Compute a transmission from formulas when no preset exists. */
function computeFormula(
  driveType: DriveType,
  piClass: PIClass,
  gearCount?: number
): TransmissionSpec {
  const gears = gearCount ?? CLASS_GEAR_BASELINE[piClass] ?? 6
  const fdBase = CLASS_FINAL_DRIVE_BASE[piClass] ?? 3.35
  const firstGear = CLASS_FIRST_GEAR[piClass] ?? 3.28
  const topGear = CLASS_TOP_GEAR[piClass] ?? 0.72

  const finalDrive = clampFinalDrive(fdBase + DRIVE_FD_ADJUST[driveType])
  const ratios = computeGeometricRatios(firstGear, topGear, gears)

  const spec: TransmissionSpec = {
    driveType,
    piClass,
    gearCount: gears,
    finalDrive,
    ratios,
    description: '',
  }
  spec.description = describeTransmission(spec)
  return spec
}

/** Build a geometric progression of gear ratios from first gear to top gear. */
function computeGeometricRatios(firstGear: number, topGear: number, count: number): number[] {
  const first = roundRatio(firstGear)
  const last = roundRatio(topGear)
  if (count === 1) return [first]
  if (count === 2) return [first, last]

  const ratios: number[] = [first]
  for (let i = 1; i < count - 1; i++) {
    const t = i / (count - 1)
    ratios.push(roundRatio(first * Math.pow(last / first, t)))
  }
  ratios.push(last)
  return ratios
}

// --- PUBLIC API ----------------------------------------------------------------

/**
 * Get the default (natural) transmission for a given drivetrain and PI class.
 *
 * The gear count is chosen by the PI class and drivetrain combination -- this is
 * the stock gearbox a car of that tier would ship with. FWD cars get taller
 * final drives, AWD cars get shorter final drives, and higher PI classes gain
 * additional gears with progressively closer ratios.
 *
 * @param driveType - Drivetrain: 'FWD', 'RWD', or 'AWD' (case-insensitive,
 *   accepts variants like '4wd', 'front', 'rear')
 * @param piClass   - Performance Index class: 'D'-'X' (case-insensitive).
 *   Numeric PI values (e.g. '800') are mapped to the nearest class.
 * @returns A TransmissionSpec with realistic Forza-style ratios, clamped to
 *   FH6 in-game slider limits.
 */
export function getDefaultTransmission(driveType: string, piClass: string): TransmissionSpec {
  const dt = normalizeDriveType(driveType)
  const pc = normalizePIClass(piClass)

  return lookupPreset(dt, pc) ?? computeFormula(dt, pc)
}

/**
 * Estimate a transmission for a given drivetrain and PI class, optionally
 * overriding the gear count.
 *
 * - If `gearCount` is omitted, the default (class-appropriate) gear count is
 *   used -- equivalent to getDefaultTransmission.
 * - If `gearCount` differs from the default, the overall ratio spread is
 *   preserved and ratios are redistributed geometrically across the requested
 *   number of steps. The final drive is left unchanged so top-speed stays
 *   consistent with the preset.
 * - If the driveType / piClass combination is not in the preset table, a
 *   formula-based estimate is computed as a fallback.
 *
 * @param driveType - Drivetrain: 'FWD', 'RWD', or 'AWD'
 * @param piClass   - PI class: 'D'-'X'
 * @param gearCount - Optional override for the number of forward gears (clamped
 *   to 2-8). When provided, ratios are rescaled to fit.
 * @returns A TransmissionSpec clamped to FH6 in-game slider limits.
 *
 * @example
 * ```ts
 * // Default S1 RWD 7-speed (Porsche 911 GT3 RS)
 * const spec = estimateTransmission('RWD', 'S1')
 *
 * // Force a 6-speed on an AWD B-class car
 * const spec2 = estimateTransmission('AWD', 'B', 6)
 * ```
 */
export function estimateTransmission(
  driveType: string,
  piClass: string,
  gearCount?: number
): TransmissionSpec {
  const dt = normalizeDriveType(driveType)
  const pc = normalizePIClass(piClass)

  const base = lookupPreset(dt, pc)
  if (!base) {
    const formulaSpec = computeFormula(dt, pc, gearCount)
    if (gearCount !== undefined && gearCount !== formulaSpec.gearCount) {
      const clampedCount = Math.max(2, Math.min(8, gearCount))
      formulaSpec.ratios = rescaleRatios(formulaSpec.ratios, clampedCount)
      formulaSpec.gearCount = clampedCount
      formulaSpec.description = describeTransmission(formulaSpec)
    }
    return formulaSpec
  }

  if (gearCount === undefined || gearCount === base.gearCount) {
    return base
  }

  const clampedCount = Math.max(2, Math.min(8, gearCount))
  const rescaled = rescaleRatios(base.ratios, clampedCount)

  const spec: TransmissionSpec = {
    driveType: base.driveType,
    piClass: base.piClass,
    gearCount: clampedCount,
    finalDrive: base.finalDrive,
    ratios: rescaled,
    description: '',
  }
  spec.description = describeTransmission(spec)
  return spec
}

/**
 * Validate that a transmission spec is internally consistent:
 * - all ratios within FH6 slider limits [0.4, 6.0]
 * - final drive within [2.0, 6.0]
 * - ratios strictly monotonically decreasing (1st shortest -> top gear tallest)
 * - ratios.length === gearCount
 */
export function isValidTransmission(spec: TransmissionSpec): boolean {
  if (spec.ratios.length !== spec.gearCount) return false
  if (spec.finalDrive < FD_MIN || spec.finalDrive > FD_MAX) return false

  // Ratios must be strictly descending (1st gear is shortest / largest)
  for (let i = 1; i < spec.ratios.length; i++) {
    if (spec.ratios[i] >= spec.ratios[i - 1]) return false
  }

  for (const r of spec.ratios) {
    if (r < RATIO_MIN || r > RATIO_MAX) return false
  }

  return true
}

export default {
  estimateTransmission,
  getDefaultTransmission,
  isValidTransmission,
  describeTransmission,
  TUNE_LIMITS,
}
