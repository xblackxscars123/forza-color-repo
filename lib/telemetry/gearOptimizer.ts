// Live gear-ratio optimization from Forza telemetry
// Observes (speed, RPM, gear) frames and suggests final drive + per-gear
// ratios so the engine sits in the power band and top gear hits redline at
// the target top speed.
import { ForzaTelemetry } from './forzaParser'

export interface GearOptimizerInput {
  frames: ForzaTelemetry[]
  tireWidth: number        // mm
  tireAspectRatio: number  // %
  rimDiameter: number      // inches
  redlineRpm: number
  peakTorqueRpm: number
  targetTopSpeedKmh: number
  currentGearRatios: number[]
  currentFinalDrive: number
  minFramesPerGear: number
}

export interface GearSuggestion {
  gear: number
  currentRatio: number
  suggestedRatio: number
  observedSpeedKmh: number
  observedRpm: number
  targetRpm: number
  reason: string
}

export interface GearOptimizerResult {
  suggestedFinalDrive: number
  suggestedRatios: number[]
  perGear: GearSuggestion[]
  confidence: number          // 0-1
  notes: string[]
}

const FH6_RATIO_MIN = 0.4
const FH6_RATIO_MAX = 6.0
const FH6_FINAL_DRIVE_MIN = 1.0
const FH6_FINAL_DRIVE_MAX = 6.0

function tireCircumferenceMeters(tw: number, ta: number, rd: number): number {
  const sidewallM = (tw * (ta / 100)) / 1000
  const rimM = rd * 0.0254
  return (rimM + 2 * sidewallM) * Math.PI
}

// effective ratio x final drive from a single (rpm, speed) observation
function effectiveRatioFd(rpm: number, speedKmh: number, circM: number): number {
  if (!speedKmh || speedKmh < 5 || !circM) return 0
  return (rpm * circM * 60) / (speedKmh * 1000)
}

export function optimizeGearing(input: GearOptimizerInput): GearOptimizerResult {
  const {
    frames,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    redlineRpm,
    peakTorqueRpm,
    targetTopSpeedKmh,
    currentGearRatios,
    currentFinalDrive,
    minFramesPerGear = 10,
  } = input

  const notes: string[] = []
  const circM = tireCircumferenceMeters(tireWidth, tireAspectRatio, rimDiameter)

  // Guard
  if (!redlineRpm || !peakTorqueRpm || !targetTopSpeedKmh || !currentFinalDrive || circM <= 0) {
    return {
      suggestedFinalDrive: currentFinalDrive,
      suggestedRatios: currentGearRatios.slice(),
      perGear: [],
      confidence: 0,
      notes: ['Insufficient car data to optimize gearing'],
    }
  }

  const numGears = currentGearRatios.length || 6
  const topRatio = currentGearRatios[numGears - 1] || 0.9

  // --- Suggested final drive: top gear at redline == target top speed ---
  let suggestedFd = (redlineRpm * circM * 60) / (topRatio * targetTopSpeedKmh * 1000)
  suggestedFd = Math.max(FH6_FINAL_DRIVE_MIN, Math.min(FH6_FINAL_DRIVE_MAX, suggestedFd))

  if (suggestedFd !== (redlineRpm * circM * 60) / (topRatio * targetTopSpeedKmh * 1000)) {
    notes.push(`Final drive clamped to FH6 limits (${FH6_FINAL_DRIVE_MIN}-${FH6_FINAL_DRIVE_MAX})`)
  }

  // --- Group frames by gear; keep accelerating, above walking speed ---
  const byGear = new Map<number, ForzaTelemetry[]>()
  for (const f of frames) {
    const g = Math.round(f.gear)
    if (g < 1 || g > numGears) continue
    if (f.speed < 8 || f.accelerator < 0.25) continue // accelerating & moving
    if (!byGear.has(g)) byGear.set(g, [])
    byGear.get(g)!.push(f)
  }

  const perGear: GearSuggestion[] = []
  let usableGears = 0

  for (let g = 1; g <= numGears; g++) {
    const gearFrames = byGear.get(g)
    const currentRatio = currentGearRatios[g - 1] ?? 0.9
    if (!gearFrames || gearFrames.length < minFramesPerGear) {
      perGear.push({
        gear: g,
        currentRatio,
        suggestedRatio: currentRatio,
        observedSpeedKmh: 0,
        observedRpm: 0,
        targetRpm: g === numGears ? redlineRpm : peakTorqueRpm,
        reason: 'Insufficient telemetry in this gear',
      })
      continue
    }

    usableGears++

    const median = (arr: number[]) => {
      const s = [...arr].sort((a, b) => a - b)
      const mid = Math.floor(s.length / 2)
      return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
    }
    const obsSpeed = median(gearFrames.map(f => f.speed))
    const obsRpm = median(gearFrames.map(f => f.currentEngineRpm))

    // Target RPM: peak torque for acceleration gears; redline for top gear
    const targetRpm = g === numGears ? redlineRpm : peakTorqueRpm

    // Suggested ratio so that at observed speed, engine sits at target RPM
    const suggestedEffective = (targetRpm * circM * 60) / (obsSpeed * 1000)
    let suggestedRatio = suggestedEffective / suggestedFd
    suggestedRatio = Math.max(FH6_RATIO_MIN, Math.min(FH6_RATIO_MAX, suggestedRatio))

    // Monotonicity: each gear shorter than the one above (gear index 1 = longest)
    if (g > 1) {
      const above = perGear[perGear.length - 1].suggestedRatio
      if (suggestedRatio >= above) suggestedRatio = above * 0.88
    }

    let reason = ''
    const pctDiff = ((suggestedRatio - currentRatio) / currentRatio) * 100
    if (Math.abs(pctDiff) < 3) {
      reason = `RPM already near ${targetRpm} at ${Math.round(obsSpeed)} km/h`
    } else if (pctDiff > 0) {
      // higher ratio number = shorter gear = more RPM at a given speed
      reason = `Shorten gear (${currentRatio.toFixed(2)} → ${suggestedRatio.toFixed(2)}) to reach ${targetRpm} RPM at ${Math.round(obsSpeed)} km/h`
    } else {
      reason = `Lengthen gear (${currentRatio.toFixed(2)} → ${suggestedRatio.toFixed(2)}) to reach ${targetRpm} RPM at ${Math.round(obsSpeed)} km/h`
    }

    perGear.push({
      gear: g,
      currentRatio,
      suggestedRatio,
      observedSpeedKmh: obsSpeed,
      observedRpm: obsRpm,
      targetRpm,
      reason,
    })
  }

  // With no usable telemetry there is no basis to change anything
  if (usableGears === 0) {
    return {
      suggestedFinalDrive: +currentFinalDrive.toFixed(2),
      suggestedRatios: currentGearRatios.slice().map(r => +r.toFixed(2)),
      perGear,
      confidence: 0,
      notes: [...notes, 'No usable telemetry; showing current gearing'],
    }
  }

  const suggestedRatios = perGear.map(p => p.suggestedRatio)

  // Confidence scales with how many gears have usable telemetry
  const confidence = Math.min(usableGears / Math.max(1, numGears), 1)

  if (usableGears < numGears) {
    notes.push(`Only ${usableGears}/${numGears} gears have enough telemetry`)
  }

  return {
    suggestedFinalDrive: +suggestedFd.toFixed(2),
    suggestedRatios: suggestedRatios.map(r => +r.toFixed(2)),
    perGear,
    confidence,
    notes,
  }
}

export default { optimizeGearing }
