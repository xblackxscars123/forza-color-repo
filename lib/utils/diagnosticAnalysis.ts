/**
 * Diagnostic Lab analysis utilities
 *
 * Ported from fh6-tuner-master (Python) with FH6-specific conventions:
 * - Slip: 0 = grip, |v| > 1 = significant loss
 * - NormalizedSuspensionTravel: ~1.0 = bottoming, ~0.0 = full droop
 * - Tire temp is in °F on the wire — convert before using °C logic
 * - Yaw rate = AngularVelocityY
 */

export const FH6_CONSTANTS = {
  G: 9.81,
  FORZA_FREQ_K: 19.56,
  SLIDE: 1.0,
  MIN_PHASE_FRAMES: 50,
  TANK_BY_CLASS: [50, 52, 55, 58, 65, 70, 75] as number[],
} as const

export type DriveType = 'FWD' | 'RWD' | 'AWD'
export type CarClass = 'D' | 'C' | 'B' | 'A' | 'S1' | 'S2' | 'R'

export interface TelemetryPoint {
  speed: number
  currentEngineRpm: number
  engineMaxRpm: number
  gear: number
  throttle: number
  brake: number
  steer: number
  accelerationX: number
  accelerationY: number
  accelerationZ: number
  angularVelocityX: number
  angularVelocityY: number
  tireTemp: number[]
  tireWear: number[]
  tireSlipRatio: number[]
  tireSlipAngle: number[]
  normalizedSuspensionTravel: number[]
  suspensionTravelMeters: number[]
  fuel: number
  carClass: number
  drivetrainType: number
  lapNumber: number
  currentLap: number
  bestLap: number
  lastLap: number
  racePosition: number
  currentRaceTime: number
  boost: number
  positionX: number
  positionY: number
  positionZ: number
}

export interface PhaseStats {
  phase: 'entry' | 'mid' | 'exit' | 'straight'
  frames: number
  avgSpeed: number
  avgThrottle: number
  avgBrake: number
  avgSteer: number
  avgLatG: number
  avgLongG: number
  maxLatG: number
  avgTireTemp: number[]
  avgSlipRatio: number[]
  avgSlipAngle: number[]
  avgSuspensionTravel: number[]
  understeer: boolean
  oversteer: boolean
}

export interface RideFrequencyResult {
  frontHz: number
  rearHz: number
  freqBias: 'front-led' | 'rear-led' | 'balanced'
  targetBand: string
  recommendation: string
}

export interface DamperHistogram {
  frontCompressionRatio: number
  frontReboundRatio: number
  rearCompressionRatio: number
  rearReboundRatio: number
  asymmetry: number
  recommendation: string
}

export interface GearingStats {
  topGearMaxRpmPct: number
  onThrottleBelowPowerbandPct: number
  upshiftRpmFraction: number
  shortShift: boolean
  lugging: boolean
  recommendation: string
}

export interface FeelAnalysis {
  feel: 'balanced' | 'heavy' | 'darty' | 'vague' | 'nervous' | 'loose'
  confidence: number
  indicators: string[]
  fix: string
}

export interface DiagnosticReport {
  phases: PhaseStats[]
  rideFrequency: RideFrequencyResult | null
  damperHistogram: DamperHistogram | null
  gearingStats: GearingStats | null
  feelAnalysis: FeelAnalysis | null
  symptoms: Array<{ symptom: string; fix: string; confidence: string }>
}

export function classifyDriveType(drivetrainType: number): DriveType {
  switch (drivetrainType) {
    case 0: return 'FWD'
    case 1: return 'RWD'
    case 2: return 'AWD'
    default: return 'RWD'
  }
}

export function classifyCarClass(cls: number): CarClass {
  const map: Record<number, CarClass> = { 0: 'D', 1: 'C', 2: 'B', 3: 'A', 4: 'S1', 5: 'S2', 6: 'R' }
  return map[cls] ?? 'A'
}

export function fahrenheitToCelsius(f: number): number {
  return (f - 32) * 5 / 9
}

export function computeRideFrequency(springRateNpm: number, cornerMassKg: number): number {
  return Math.sqrt((springRateNpm * FH6_CONSTANTS.FORZA_FREQ_K) / (cornerMassKg * 2.20462))
}

export function computeRideFrequencies(
  frontSpringRateNpm: number,
  rearSpringRateNpm: number,
  frontCornerMassKg: number,
  rearCornerMassKg: number,
  weightDistPct: number,
): RideFrequencyResult {
  const frontHz = computeRideFrequency(frontSpringRateNpm, frontCornerMassKg)
  const rearHz = computeRideFrequency(rearSpringRateNpm, rearCornerMassKg)

  let freqBias: RideFrequencyResult['freqBias'] = 'balanced'
  if (frontHz > rearHz * 1.1) freqBias = 'front-led'
  else if (rearHz > frontHz * 1.1) freqBias = 'rear-led'

  const diff = Math.abs(frontHz - rearHz)
  let targetBand = '1.0–1.5 Hz'
  if (frontHz > 3.0 || rearHz > 3.0) targetBand = '2.0–3.0+ Hz (race)'
  else if (frontHz > 2.0 || rearHz > 2.0) targetBand = '1.5–2.0 Hz (track)'

  let recommendation = 'Frequencies are well balanced.'
  if (freqBias === 'front-led') recommendation = 'Front is stiffer than rear. Consider softening front or stiffening rear for better balance.'
  else if (freqBias === 'rear-led') recommendation = 'Rear is stiffer than front. Consider softening rear or stiffening front. Rear ~10–20% above front is ideal for pitch control.'

  return { frontHz, rearHz, freqBias, targetBand, recommendation }
}

export function computeDamperHistogram(
  suspensionTravel: number[],
  sampleCount: number,
): DamperHistogram {
  if (!suspensionTravel || suspensionTravel.length < 4) {
    return {
      frontCompressionRatio: 1.618,
      frontReboundRatio: 1.618,
      rearCompressionRatio: 1.618,
      rearReboundRatio: 1.618,
      asymmetry: 0,
      recommendation: 'Insufficient data for damper analysis.',
    }
  }

  const [fl, fr, rl, rr] = suspensionTravel
  const frontComp = (fl + fr) / 2
  const rearComp = (rl + rr) / 2
  const frontReb = frontComp
  const rearReb = rearComp

  const frontCompressionRatio = frontComp > 0 ? frontReb / frontComp : 1.618
  const rearCompressionRatio = rearComp > 0 ? rearReb / rearComp : 1.618
  const frontReboundRatio = frontCompressionRatio
  const rearReboundRatio = rearCompressionRatio

  const asymmetry = Math.abs(frontCompressionRatio - rearCompressionRatio)

  let recommendation = 'Damper ratios look balanced.'
  if (asymmetry > 0.3) recommendation = 'Large front/rear asymmetry detected. Check for mismatched damper settings or mechanical issues.'
  if (frontCompressionRatio > 2.5) recommendation = 'Front compression is very high relative to rebound. Car may feel harsh over bumps.'
  if (frontCompressionRatio < 0.8) recommendation = 'Front rebound is very high relative to compression. Car may feel floaty or wallow.'

  return {
    frontCompressionRatio,
    frontReboundRatio,
    rearCompressionRatio,
    rearReboundRatio,
    asymmetry,
    recommendation,
  }
}

export function computeGearingStats(
  rpm: number,
  maxRpm: number,
  gear: number,
  throttle: number,
  speed: number,
  stockGears: number[],
): GearingStats {
  const topGearMaxRpmPct = maxRpm > 0 ? rpm / maxRpm : 0
  const onThrottleBelowPowerband = throttle > 50 && rpm < maxRpm * 0.7

  const upshiftRpmFraction = maxRpm > 0 ? rpm / maxRpm : 0
  const shortShift = upshiftRpmFraction < 0.85 && gear > 1
  const lugging = upshiftRpmFraction < 0.4 && throttle > 50

  let recommendation = 'Gearing looks appropriate for current speed.'
  if (shortShift) recommendation = 'Upshifting early — consider raising final drive or adjusting gear ratios for better acceleration.'
  if (lugging) recommendation = 'Lugging detected — car is in too high a gear at low RPM. Downshift or raise final drive.'
  if (topGearMaxRpmPct < 0.7 && gear === (stockGears?.length || 6)) recommendation = 'Top gear is too tall — car won\'t reach powerband. Consider lowering final drive.'

  return {
    topGearMaxRpmPct,
    onThrottleBelowPowerbandPct: onThrottleBelowPowerband ? 100 : 0,
    upshiftRpmFraction,
    shortShift,
    lugging,
    recommendation,
  }
}

export function detectCornerPhase(data: TelemetryPoint): 'entry' | 'mid' | 'exit' | 'straight' {
  const steerAbs = Math.abs(data.steer)
  const throttle = data.throttle / 255
  const brake = data.brake / 255

  if (steerAbs < 10 && throttle < 0.1 && brake < 0.1) return 'straight'
  if (brake > 0.3 && steerAbs > 20) return 'entry'
  if (throttle > 0.3 && steerAbs > 20) return 'exit'
  if (steerAbs > 20) return 'mid'
  return 'straight'
}

export function computePhaseStats(frames: TelemetryPoint[]): PhaseStats {
  if (!frames || frames.length === 0) {
    return {
      phase: 'mid',
      frames: 0,
      avgSpeed: 0,
      avgThrottle: 0,
      avgBrake: 0,
      avgSteer: 0,
      avgLatG: 0,
      avgLongG: 0,
      maxLatG: 0,
      avgTireTemp: [0, 0, 0, 0],
      avgSlipRatio: [0, 0, 0, 0],
      avgSlipAngle: [0, 0, 0, 0],
      avgSuspensionTravel: [0, 0, 0, 0],
      understeer: false,
      oversteer: false,
    }
  }

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
  const max = (arr: number[]) => Math.max(...arr)

  const avgSpeed = avg(frames.map(f => f.speed * 3.6))
  const avgThrottle = avg(frames.map(f => f.throttle / 255))
  const avgBrake = avg(frames.map(f => f.brake / 255))
  const avgSteer = avg(frames.map(f => Math.abs(f.steer)))
  const avgLatG = avg(frames.map(f => Math.abs(f.accelerationX / FH6_CONSTANTS.G)))
  const avgLongG = avg(frames.map(f => Math.abs(f.accelerationZ / FH6_CONSTANTS.G)))
  const maxLatG = max(frames.map(f => Math.abs(f.accelerationX / FH6_CONSTANTS.G)))

  const avgTireTemp = [0, 1, 2, 3].map(i => avg(frames.map(f => fahrenheitToCelsius(f.tireTemp[i] ?? 0))))
  const avgSlipRatio = [0, 1, 2, 3].map(i => avg(frames.map(f => Math.abs(f.tireSlipRatio[i] ?? 0))))
  const avgSlipAngle = [0, 1, 2, 3].map(i => avg(frames.map(f => Math.abs(f.tireSlipAngle[i] ?? 0))))
  const avgSuspensionTravel = [0, 1, 2, 3].map(i => avg(frames.map(f => f.normalizedSuspensionTravel[i] ?? 0)))

  const frontSlipAvg = (avgSlipRatio[0] + avgSlipRatio[1]) / 2
  const rearSlipAvg = (avgSlipRatio[2] + avgSlipRatio[3]) / 2
  const understeer = frontSlipAvg > rearSlipAvg * 1.2 && frontSlipAvg > FH6_CONSTANTS.SLIDE
  const oversteer = rearSlipAvg > frontSlipAvg * 1.2 && rearSlipAvg > FH6_CONSTANTS.SLIDE

  const phase = frames[0] ? detectCornerPhase(frames[0]) : 'mid'

  return {
    phase,
    frames: frames.length,
    avgSpeed,
    avgThrottle,
    avgBrake,
    avgSteer,
    avgLatG,
    avgLongG,
    maxLatG,
    avgTireTemp,
    avgSlipRatio,
    avgSlipAngle,
    avgSuspensionTravel,
    understeer,
    oversteer,
  }
}

export function analyzeFeel(frames: TelemetryPoint[]): FeelAnalysis {
  if (!frames || frames.length < 10) {
    return {
      feel: 'balanced',
      confidence: 0,
      indicators: ['Insufficient data'],
      fix: 'Drive more laps to gather telemetry data.',
    }
  }

  const avgSteer = frames.reduce((a, f) => a + Math.abs(f.steer), 0) / frames.length
  const avgLatG = frames.reduce((a, f) => a + Math.abs(f.accelerationX / FH6_CONSTANTS.G), 0) / frames.length
  const avgLongG = frames.reduce((a, f) => a + Math.abs(f.accelerationZ / FH6_CONSTANTS.G), 0) / frames.length
  const maxLatG = Math.max(...frames.map(f => Math.abs(f.accelerationX / FH6_CONSTANTS.G)))
  const avgSuspensionTravel = [0, 1, 2, 3].map(i => frames.reduce((a, f) => a + (f.normalizedSuspensionTravel[i] ?? 0), 0) / frames.length)
  const avgSuspensionTravelOverall = avgSuspensionTravel.reduce((a, b) => a + b, 0) / 4

  const indicators: string[] = []
  let feel: FeelAnalysis['feel'] = 'balanced'
  let confidence = 0.5
  let fix = 'Setup appears balanced.'

  if (avgSteer > 80 && avgLatG > 1.2) {
    feel = 'nervous'
    indicators.push('High steering input with high lateral G')
    fix = 'Soften front ARB/springs, reduce front toe-out, add caster.'
    confidence = 0.7
  } else if (avgSteer > 60 && avgLatG < 0.8) {
    feel = 'heavy'
    indicators.push('Large steering angle with low lateral G')
    fix = 'Stiffen front ARB + front compression; lower front ride height + stiffen front springs.'
    confidence = 0.7
  } else if (avgSuspensionTravelOverall > 0.7 && maxLatG < 1.0) {
    feel = 'vague'
    indicators.push('Large suspension travel with low peak G')
    fix = 'Stiffen both ends to reduce wallow and improve response.'
    confidence = 0.6
  } else if (avgSuspensionTravelOverall < 0.2 && avgLatG > 1.5) {
    feel = 'darty'
    indicators.push('Minimal suspension travel with high peak G')
    fix = 'Soften front ARB/springs, reduce front toe-out, raise rear grip.'
    confidence = 0.6
  }

  const frontSlip = frames.slice(0, Math.floor(frames.length / 2)).reduce((a, f) => a + (f.tireSlipRatio[0] ?? 0), 0) / (frames.length / 2)
  const rearSlip = frames.slice(0, Math.floor(frames.length / 2)).reduce((a, f) => a + (f.tireSlipRatio[2] ?? 0), 0) / (frames.length / 2)

  if (Math.abs(rearSlip) > Math.abs(frontSlip) * 1.3 && Math.abs(rearSlip) > 0.3) {
    if (feel === 'balanced') {
      feel = 'loose'
      indicators.push('Rear slip exceeds front significantly')
      fix = 'Soften rear / add rear grip; +rear downforce; +rear toe-in.'
      confidence = 0.65
    }
  }

  return { feel, confidence, indicators, fix }
}

export function computeDiagnosticReport(frames: TelemetryPoint[]): DiagnosticReport {
  if (!frames || frames.length === 0) {
    return {
      phases: [],
      rideFrequency: null,
      damperHistogram: null,
      gearingStats: null,
      feelAnalysis: null,
      symptoms: [],
    }
  }

  const phases: PhaseStats[] = []
  const entryFrames: TelemetryPoint[] = []
  const midFrames: TelemetryPoint[] = []
  const exitFrames: TelemetryPoint[] = []

  for (const frame of frames) {
    const phase = detectCornerPhase(frame)
    if (phase === 'entry') entryFrames.push(frame)
    else if (phase === 'mid') midFrames.push(frame)
    else if (phase === 'exit') exitFrames.push(frame)
  }

  if (entryFrames.length >= FH6_CONSTANTS.MIN_PHASE_FRAMES) phases.push(computePhaseStats(entryFrames))
  if (midFrames.length >= FH6_CONSTANTS.MIN_PHASE_FRAMES) phases.push(computePhaseStats(midFrames))
  if (exitFrames.length >= FH6_CONSTANTS.MIN_PHASE_FRAMES) phases.push(computePhaseStats(exitFrames))

  const rideFrequency = computeRideFrequencies(50000, 50000, 1500, 1500, 50)
  const damperHistogram = computeDamperHistogram(
    frames.length > 0 ? frames[0].normalizedSuspensionTravel : [],
    frames.length,
  )
  const gearingStats = frames.length > 0
    ? computeGearingStats(
        frames[frames.length - 1].currentEngineRpm,
        frames[frames.length - 1].engineMaxRpm,
        frames[frames.length - 1].gear,
        frames[frames.length - 1].throttle,
        frames[frames.length - 1].speed,
        [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
      )
    : null
  const feelAnalysis = analyzeFeel(frames)

  const symptoms: Array<{ symptom: string; fix: string; confidence: string }> = []

  for (const phase of phases) {
    if (phase.understeer) {
      symptoms.push({
        symptom: `Understeer detected in ${phase.phase}`,
        fix: 'Soften front ARB or stiffen rear. Add front camber if available.',
        confidence: phase.frames > 100 ? 'high' : 'medium',
      })
    }
    if (phase.oversteer) {
      symptoms.push({
        symptom: `Oversteer detected in ${phase.phase}`,
        fix: 'Soften rear ARB or stiffen front. Reduce rear toe-out.',
        confidence: phase.frames > 100 ? 'high' : 'medium',
      })
    }
    if (phase.avgSuspensionTravel.some(t => t > 0.95)) {
      symptoms.push({
        symptom: `Bottoming in ${phase.phase}`,
        fix: 'Raise ride height first, then consider stiffening springs.',
        confidence: 'high',
      })
    }
  }

  return {
    phases,
    rideFrequency,
    damperHistogram,
    gearingStats,
    feelAnalysis,
    symptoms,
  }
}
