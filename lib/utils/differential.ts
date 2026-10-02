// ─── DIFFERENTIAL ────────────────────────────────────────────────────────────
// Torque split math for the TuneForge differential visualizer.
//
// The tune engine emits a Differential page whose rows are dynamic per
// drivetrain (see lib/utils/tune-engine.ts):
//
//   FWD  -> Front Accel, Front Decel
//   RWD  -> Rear Accel,  Rear Decel
//   AWD  -> Front Accel,  Front Decel, Rear Accel, Rear Decel, Center Balance
//
// Values are strings with a `%` suffix, and the center balance row carries a
// trailing ` rear` (`"70% rear"`). Everything here is pure and dependency free.

export type DriveType = 'FWD' | 'RWD' | 'AWD'

export interface DifferentialInput {
  driveType: DriveType
  frontAccel: number
  frontDecel: number
  rearAccel: number
  rearDecel: number
  centerRear: number
  /** Driver throttle demand, 0..1. */
  throttle: number
  /** Driver braking demand, 0..1. */
  braking: number
}

export interface TorqueSplit {
  /** Percentage of total torque reaching the front axle. */
  front: number
  /** Percentage of total torque reaching the rear axle. */
  rear: number
  /** Effective center differential bias toward the rear, in percent. */
  centerBiasRear: number
}

export interface DiffSettings {
  driveType: DriveType
  frontAccel: number
  frontDecel: number
  rearAccel: number
  rearDecel: number
  centerRear: number
}

export const DIFF_PAGE_KEY = 'Differential'

function finite(value: unknown, fallback = 0): number {
  const parsed = typeof value === 'number' ? value : parseFloat(String(value ?? ''))
  return Number.isFinite(parsed) ? parsed : fallback
}

function clampPct(value: unknown): number {
  return Math.max(0, Math.min(100, finite(value)))
}

function clampUnit(value: unknown): number {
  return Math.max(0, Math.min(1, finite(value)))
}

/**
 * Net drive demand. Throttle pushes the diffs toward their accel lock values,
 * braking toward their decel lock values. Coasting (no input at all) sits at
 * the decel end of the blend.
 */
function driveDemand(throttle: number, braking: number): number {
  return clampUnit(clampUnit(throttle) - clampUnit(braking))
}

function blendLock(decelPct: number, accelPct: number, demand: number): number {
  return decelPct + (accelPct - decelPct) * demand
}

/**
 * Blend the accel/decel lock percentages by the throttle/braking mix, then
 * resolve the front/rear torque split.
 *
 * A single driven axle (FWD/RWD) is always 100/0. AWD starts from the center
 * differential bias and is tilted toward whichever axle diff is more locked,
 * because a tighter-coupled axle carries more of the transferred torque.
 */
export function calculateTorqueSplit(input: DifferentialInput): TorqueSplit {
  const driveType: DriveType =
    input?.driveType === 'AWD' || input?.driveType === 'RWD' ? input.driveType : 'FWD'

  const demand = driveDemand(input?.throttle, input?.braking)

  const frontAccel = clampPct(input?.frontAccel)
  const frontDecel = clampPct(input?.frontDecel)
  const rearAccel = clampPct(input?.rearAccel)
  const rearDecel = clampPct(input?.rearDecel)
  const centerRear = clampPct(input?.centerRear)

  const frontLock = blendLock(frontDecel, frontAccel, demand)
  const rearLock = blendLock(rearDecel, rearAccel, demand)

  if (driveType === 'FWD') {
    return { front: 100, rear: 0, centerBiasRear: 0 }
  }

  if (driveType === 'RWD') {
    return { front: 0, rear: 100, centerBiasRear: 100 }
  }

  // AWD: the center diff sets the baseline, the axle diffs tilt it.
  const baseFront = 100 - centerRear
  const coupling = clampPct(frontLock + rearLock) / 200
  const lockTilt = ((rearLock - frontLock) / 100) * coupling * 50
  const front = Math.max(0, Math.min(100, baseFront + lockTilt))
  const rear = Math.max(0, Math.min(100, 100 - front))

  const total = front + rear
  if (total <= 0) return { front: 50, rear: 50, centerBiasRear: 50 }

  return {
    front: (front / total) * 100,
    rear: (rear / total) * 100,
    centerBiasRear: (rear / total) * 100
  }
}

interface TunePageRow {
  key?: string
  value?: string | number
}

function parsePercent(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null
  const text = String(raw)
  if (text.trim() === '') return null
  const match = text.match(/-?\d+(?:\.\d+)?/)
  if (!match) return null
  return clampPct(parseFloat(match[0]))
}

function findRowValue(rows: TunePageRow[], pattern: RegExp): number | null {
  const row = rows.find((entry) => pattern.test(String(entry?.key ?? '')))
  if (!row) return null
  return parsePercent(row.value)
}

/**
 * Read the Differential page emitted by the tune engine. Returns null when the
 * page is absent or carries no recognisable rows, so the caller can fall back
 * to an empty state instead of rendering invented numbers.
 */
export function getDiffSettingsFromTune(tunePages: Record<string, any>): DiffSettings | null {
  const rows = tunePages?.[DIFF_PAGE_KEY]?.values
  if (!Array.isArray(rows) || rows.length === 0) return null

  const frontAccel = findRowValue(rows, /front\s*accel/i)
  const frontDecel = findRowValue(rows, /front\s*decel/i)
  const rearAccel = findRowValue(rows, /rear\s*accel/i)
  const rearDecel = findRowValue(rows, /rear\s*decel/i)
  const centerRear = findRowValue(rows, /center\s*balance/i)

  const hasFront = frontAccel !== null || frontDecel !== null
  const hasRear = rearAccel !== null || rearDecel !== null
  if (!hasFront && !hasRear) return null

  const driveType: DriveType = hasFront && hasRear ? 'AWD' : hasFront ? 'FWD' : 'RWD'

  return {
    driveType,
    frontAccel: frontAccel ?? 0,
    frontDecel: frontDecel ?? 0,
    rearAccel: rearAccel ?? 0,
    rearDecel: rearDecel ?? 0,
    centerRear: driveType === 'AWD' ? (centerRear ?? 50) : driveType === 'RWD' ? 100 : 0
  }
}

function powerWord(accel: number, axle: 'front' | 'rear'): string {
  if (accel >= 70) return axle + '-biased on power with strong exit traction'
  if (accel <= 30) return 'open on power, so the axle spins up easily'
  return 'even power delivery, no strong bias either way'
}

function decelWord(decel: number): string {
  if (decel >= 50) return 'locked on the overrun, resisting rotation'
  if (decel <= 20) return 'little rotation on entry'
  return 'mild rotation on entry'
}

/** Plain-language read of what the current lock values do on and off power. */
export function describeLockBehavior(settings: DiffSettings): { onPower: string; offPower: string } {
  const driveType: DriveType =
    settings?.driveType === 'AWD' || settings?.driveType === 'RWD' ? settings.driveType : 'FWD'

  const fAccel = clampPct(settings?.frontAccel)
  const fDecel = clampPct(settings?.frontDecel)
  const rAccel = clampPct(settings?.rearAccel)
  const rDecel = clampPct(settings?.rearDecel)
  const center = clampPct(settings?.centerRear)

  if (driveType === 'FWD') {
    return {
      onPower: 'Front accel ' + fAccel + '% -- ' + powerWord(fAccel, 'front') + '.',
      offPower: 'Front decel ' + fDecel + '% -- ' + decelWord(fDecel) + '.'
    }
  }

  if (driveType === 'RWD') {
    return {
      onPower: 'Rear accel ' + rAccel + '% -- ' + powerWord(rAccel, 'rear') + '.',
      offPower: 'Rear decel ' + rDecel + '% -- ' + decelWord(rDecel) + '.'
    }
  }

  return {
    onPower:
      'Rear accel ' + rAccel + '% at ' + center + '% center rear -- ' + powerWord(rAccel, 'rear') + '.',
    offPower: 'Rear decel ' + rDecel + '% at ' + center + '% center rear -- ' + decelWord(rDecel) + '.'
  }
}

export default {
  calculateTorqueSplit,
  getDiffSettingsFromTune,
  describeLockBehavior,
  DIFF_PAGE_KEY
}