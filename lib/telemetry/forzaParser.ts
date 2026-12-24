// Forza Horizon/Motorsport UDP packet parser
// Based on Forza telemetry format

export interface ForzaTelemetry {
  // Header
  isRaceOn: boolean
  timestampMS: bigint
  engineMaxRpm: number
  engineIdleRpm: number
  currentEngineRpm: number
  
  // Acceleration
  accelerationX: number
  accelerationY: number
  accelerationZ: number
  
  // Velocity
  velocityX: number
  velocityY: number
  velocityZ: number
  
  // Angular velocity
  angularVelocityX: number
  angularVelocityY: number
  angularVelocityZ: number
  
  // Orientation
  yaw: number
  pitch: number
  roll: number
  
  // Normalized suspension travel
  normalisedSuspensionTravelFrontLeft: number
  normalisedSuspensionTravelFrontRight: number
  normalisedSuspensionTravelRearLeft: number
  normalisedSuspensionTravelRearRight: number
  
  // Tire slip ratio
  tireSlipRatioFrontLeft: number
  tireSlipRatioFrontRight: number
  tireSlipRatioRearLeft: number
  tireSlipRatioRearRight: number
  
  // Wheel rotation speed
  wheelRotationSpeedFrontLeft: number
  wheelRotationSpeedFrontRight: number
  wheelRotationSpeedRearLeft: number
  wheelRotationSpeedRearRight: number
  
  // Wheel on rumble strip
  wheelOnRumbleStripFrontLeft: number
  wheelOnRumbleStripFrontRight: number
  wheelOnRumbleStripRearLeft: number
  wheelOnRumbleStripRearRight: number
  
  // Wheel in puddle
  wheelInPuddleDepthFrontLeft: number
  wheelInPuddleDepthFrontRight: number
  wheelInPuddleDepthRearLeft: number
  wheelInPuddleDepthRearRight: number
  
  // Surface rumble
  surfaceRumbleFrontLeft: number
  surfaceRumbleFrontRight: number
  surfaceRumbleRearLeft: number
  surfaceRumbleRearRight: number
  
  // Tire slip angle
  tireSlipAngleFrontLeft: number
  tireSlipAngleFrontRight: number
  tireSlipAngleRearLeft: number
  tireSlipAngleRearRight: number
  
  // Tire combined slip
  tireCombinedSlipFrontLeft: number
  tireCombinedSlipFrontRight: number
  tireCombinedSlipRearLeft: number
  tireCombinedSlipRearRight: number
  
  // Suspension travel
  suspensionTravelMetersFrontLeft: number
  suspensionTravelMetersFrontRight: number
  suspensionTravelMetersRearLeft: number
  suspensionTravelMetersRearRight: number
  
  // Car state
  carOrdinal: number
  carClass: number
  carPerformanceIndex: number
  drivetrainType: number
  numCylinders: number
  
  // Position
  positionX: number
  positionY: number
  positionZ: number
  
  // Speed
  speed: number
  power: number
  torque: number
  
  // Tires
  tireTempFrontLeft: number
  tireTempFrontRight: number
  tireTempRearLeft: number
  tireTempRearRight: number
  
  // Boost
  boost: number
  fuel: number
  distanceTraveled: number
  bestLap: number
  lastLap: number
  currentLap: number
  currentRaceTime: number
  
  // Lap
  lapNumber: number
  racePosition: number
  accelerator: number
  brake: number
  clutch: number
  handBrake: number
  gear: number
  steer: number
  
  // Normalized driving inputs
  normalizedDrivingLine: number
  normalizedAIBrakeDifference: number
  
  // Tires
  tireWearFrontLeft: number
  tireWearFrontRight: number
  tireWearRearLeft: number
  tireWearRearRight: number
  
  // Track
  trackOrdinal: number
}

export function parseForzaPacket(buffer: Uint8Array | Buffer): ForzaTelemetry | null {
  try {
    // Forza Horizon UDP telemetry packet (Dash format) — 364 bytes when complete.
    // Read fields sequentially at their documented offsets.
    if (buffer.length < 364) return null

    let offset = 0
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)

    const readI32 = () => { const v = view.getInt32(offset); offset += 4; return v }
    const readF32 = () => { const v = view.getFloat32(offset); offset += 4; return v }
    const readI64 = () => { const v = view.getBigInt64(offset); offset += 8; return v }

    const isRaceOn = readI32() !== 0
    const timestampMS = readI64()
    const engineMaxRpm = readF32()
    const engineIdleRpm = readF32()
    const currentEngineRpm = readF32()

    const accelerationX = readF32()
    const accelerationY = readF32()
    const accelerationZ = readF32()

    const velocityX = readF32()
    const velocityY = readF32()
    const velocityZ = readF32()

    const angularVelocityX = readF32()
    const angularVelocityY = readF32()
    const angularVelocityZ = readF32()

    const yaw = readF32()
    const pitch = readF32()
    const roll = readF32()

    const normalisedSuspensionTravelFrontLeft = readF32()
    const normalisedSuspensionTravelFrontRight = readF32()
    const normalisedSuspensionTravelRearLeft = readF32()
    const normalisedSuspensionTravelRearRight = readF32()

    const tireSlipRatioFrontLeft = readF32()
    const tireSlipRatioFrontRight = readF32()
    const tireSlipRatioRearLeft = readF32()
    const tireSlipRatioRearRight = readF32()

    const wheelRotationSpeedFrontLeft = readF32()
    const wheelRotationSpeedFrontRight = readF32()
    const wheelRotationSpeedRearLeft = readF32()
    const wheelRotationSpeedRearRight = readF32()

    const wheelOnRumbleStripFrontLeft = readF32()
    const wheelOnRumbleStripFrontRight = readF32()
    const wheelOnRumbleStripRearLeft = readF32()
    const wheelOnRumbleStripRearRight = readF32()

    const wheelInPuddleDepthFrontLeft = readF32()
    const wheelInPuddleDepthFrontRight = readF32()
    const wheelInPuddleDepthRearLeft = readF32()
    const wheelInPuddleDepthRearRight = readF32()

    const surfaceRumbleFrontLeft = readF32()
    const surfaceRumbleFrontRight = readF32()
    const surfaceRumbleRearLeft = readF32()
    const surfaceRumbleRearRight = readF32()

    const tireSlipAngleFrontLeft = readF32()
    const tireSlipAngleFrontRight = readF32()
    const tireSlipAngleRearLeft = readF32()
    const tireSlipAngleRearRight = readF32()

    const tireCombinedSlipFrontLeft = readF32()
    const tireCombinedSlipFrontRight = readF32()
    const tireCombinedSlipRearLeft = readF32()
    const tireCombinedSlipRearRight = readF32()

    const suspensionTravelMetersFrontLeft = readF32()
    const suspensionTravelMetersFrontRight = readF32()
    const suspensionTravelMetersRearLeft = readF32()
    const suspensionTravelMetersRearRight = readF32()

    const carOrdinal = readI32()
    const carClass = readI32()
    const carPerformanceIndex = readI32()
    const drivetrainType = readI32()
    const numCylinders = readI32()

    const positionX = readF32()
    const positionY = readF32()
    const positionZ = readF32()

    const speedMps = readF32()
    const power = readF32()
    const torque = readF32()

    const tireTempFrontLeft = readF32()
    const tireTempFrontRight = readF32()
    const tireTempRearLeft = readF32()
    const tireTempRearRight = readF32()

    const boost = readF32()
    const fuel = readF32()
    const distanceTraveled = readF32()
    const bestLap = readF32()
    const lastLap = readF32()
    const currentLap = readF32()
    const currentRaceTime = readF32()

    const lapNumber = readI32()
    const racePosition = readI32()
    const accelerator = readF32()
    const brake = readF32()
    const clutch = readF32()
    const handBrake = readF32()
    const gear = readF32()
    const steer = readF32()

    const normalizedDrivingLine = readF32()
    const normalizedAIBrakeDifference = readF32()

    const tireWearFrontLeft = readF32()
    const tireWearFrontRight = readF32()
    const tireWearRearLeft = readF32()
    const tireWearRearRight = readF32()

    const trackOrdinal = readI32()

    return {
      isRaceOn,
      timestampMS,
      engineMaxRpm,
      engineIdleRpm,
      currentEngineRpm,
      accelerationX, accelerationY, accelerationZ,
      velocityX, velocityY, velocityZ,
      angularVelocityX, angularVelocityY, angularVelocityZ,
      yaw, pitch, roll,
      normalisedSuspensionTravelFrontLeft,
      normalisedSuspensionTravelFrontRight,
      normalisedSuspensionTravelRearLeft,
      normalisedSuspensionTravelRearRight,
      tireSlipRatioFrontLeft, tireSlipRatioFrontRight,
      tireSlipRatioRearLeft, tireSlipRatioRearRight,
      wheelRotationSpeedFrontLeft, wheelRotationSpeedFrontRight,
      wheelRotationSpeedRearLeft, wheelRotationSpeedRearRight,
      wheelOnRumbleStripFrontLeft, wheelOnRumbleStripFrontRight,
      wheelOnRumbleStripRearLeft, wheelOnRumbleStripRearRight,
      wheelInPuddleDepthFrontLeft, wheelInPuddleDepthFrontRight,
      wheelInPuddleDepthRearLeft, wheelInPuddleDepthRearRight,
      surfaceRumbleFrontLeft, surfaceRumbleFrontRight,
      surfaceRumbleRearLeft, surfaceRumbleRearRight,
      tireSlipAngleFrontLeft, tireSlipAngleFrontRight,
      tireSlipAngleRearLeft, tireSlipAngleRearRight,
      tireCombinedSlipFrontLeft, tireCombinedSlipFrontRight,
      tireCombinedSlipRearLeft, tireCombinedSlipRearRight,
      suspensionTravelMetersFrontLeft, suspensionTravelMetersFrontRight,
      suspensionTravelMetersRearLeft, suspensionTravelMetersRearRight,
      carOrdinal, carClass, carPerformanceIndex, drivetrainType, numCylinders,
      positionX, positionY, positionZ,
      speed: speedMps * 3.6,
      power, torque,
      tireTempFrontLeft, tireTempFrontRight, tireTempRearLeft, tireTempRearRight,
      boost, fuel, distanceTraveled, bestLap, lastLap, currentLap, currentRaceTime,
      lapNumber, racePosition, accelerator, brake, clutch, handBrake, gear, steer,
      normalizedDrivingLine, normalizedAIBrakeDifference,
      tireWearFrontLeft, tireWearFrontRight, tireWearRearLeft, tireWearRearRight,
      trackOrdinal
    }
  } catch {
    return null
  }
}
