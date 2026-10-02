/**
 * Gearing Utilities for Forza Horizon 6 / TuneForge
 * Comprehensive gearing calculations including gear metrics, optimal final drive,
 * shift points, and validation.
 */

export interface GearingInput {
  ratios: number[];
  finalDrive: number;
  tireWidth: number;
  tireAspectRatio: number;
  rimDiameter: number;
  redlineRpm: number;
  peakTorqueRpm?: number;
  maxSpeed?: number;
  units: "metric" | "imperial";
}

export interface GearMetrics {
  gear: number;
  ratio: number;
  speedAtRedline: number;
  speedAtPeakTorque?: number;
  rpmDropOnUpshift?: number;
  optimalShiftRpm?: number;
  rpmAtMaxSpeed?: number;
}

export interface GearingResult {
  gears: GearMetrics[];
  finalDrive: number;
  topSpeed: number;
  topGearRpmAtMaxSpeed: number;
  gearsWereReduced: boolean;
  warnings: string[];
}

export interface FinalDriveResult {
  finalDrive: number;
  topSpeed: number;
  rpmAtTopSpeed: number;
  warnings: string[];
}

export interface ShiftPointResult {
  gear: number;
  optimalShiftRpm: number;
  nextGearRpm: number;
  powerAtShift: number;
  powerAtNextGear: number;
}

/**
 * FH6 gear ratio slider limits
 */
export const FH6_RATIO_MIN = 0.4;
export const FH6_RATIO_MAX = 6.0;
export const FH6_FINAL_DRIVE_MIN = 1.0;
export const FH6_FINAL_DRIVE_MAX = 6.0;

/**
 * Calculate tire circumference in meters
 * @param tireWidth - Tire width in mm (e.g., 275)
 * @param aspectRatio - Aspect ratio as percentage (e.g., 35)
 * @param rimDiameter - Rim diameter in inches (e.g., 19)
 * @returns Circumference in meters
 */
export function calculateTireCircumference(
  tireWidth: number,
  aspectRatio: number,
  rimDiameter: number
): number {
  const sidewallHeight = (tireWidth * aspectRatio) / 100000; // mm to meters
  const rimDiameterMeters = rimDiameter * 0.0254; // inches to meters
  const tireDiameter = rimDiameterMeters + 2 * sidewallHeight;
  return tireDiameter * Math.PI;
}

/**
 * Calculate speed at given RPM
 * @param ratio - Gear ratio
 * @param finalDrive - Final drive ratio
 * @param circumference - Tire circumference in meters
 * @param rpm - Engine RPM
 * @returns Speed in km/h
 */
export function speedAtRpm(
  ratio: number,
  finalDrive: number,
  circumference: number,
  rpm: number
): number {
  if (ratio <= 0 || finalDrive <= 0 || circumference <= 0 || rpm < 0) {
    return 0;
  }
  // RPM * circumference / (ratio * finalDrive) * 60 / 1000 = km/h
  return (rpm * circumference * 60) / (ratio * finalDrive * 1000);
}

/**
 * Calculate RPM at given speed
 * @param ratio - Gear ratio
 * @param finalDrive - Final drive ratio
 * @param circumference - Tire circumference in meters
 * @param speedKmh - Speed in km/h
 * @returns Engine RPM
 */
export function rpmAtSpeed(
  ratio: number,
  finalDrive: number,
  circumference: number,
  speedKmh: number
): number {
  if (ratio <= 0 || finalDrive <= 0 || circumference <= 0 || speedKmh < 0) {
    return 0;
  }
  // speed * ratio * finalDrive * 1000 / (circumference * 60) = RPM
  return (speedKmh * ratio * finalDrive * 1000) / (circumference * 60);
}

/**
 * Calculate RPM drop when upshifting
 * @param currentRatio - Current gear ratio
 * @param nextRatio - Next gear ratio
 * @param currentRpm - Current RPM before shift
 * @returns RPM drop amount
 */
export function calculateRpmDrop(
  currentRatio: number,
  nextRatio: number,
  currentRpm: number
): number {
  if (currentRatio <= 0 || nextRatio <= 0 || currentRpm <= 0) {
    return 0;
  }
  const nextRpm = currentRpm * (nextRatio / currentRatio);
  return currentRpm - nextRpm;
}

/**
 * Validate gear ratios against FH6 slider limits
 * @param ratios - Array of gear ratios
 * @param finalDrive - Final drive ratio
 * @returns Validation result with warnings
 */
export function validateGearRatios(
  ratios: number[],
  finalDrive: number
): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  ratios.forEach((ratio, index) => {
    if (ratio < FH6_RATIO_MIN || ratio > FH6_RATIO_MAX) {
      warnings.push(
        `Gear ${index + 1} ratio ${ratio.toFixed(3)} is outside FH6 limits ` +
        `(${FH6_RATIO_MIN}-${FH6_RATIO_MAX})`
      );
    }
  });

  if (finalDrive < FH6_FINAL_DRIVE_MIN || finalDrive > FH6_FINAL_DRIVE_MAX) {
    warnings.push(
      `Final drive ${finalDrive.toFixed(3)} is outside FH6 limits ` +
      `(${FH6_FINAL_DRIVE_MIN}-${FH6_FINAL_DRIVE_MAX})`
    );
  }

  // Check for reasonable ratio progression (each gear should be shorter than previous)
  for (let i = 1; i < ratios.length; i++) {
    if (ratios[i] >= ratios[i - 1]) {
      warnings.push(
        `Gear ${i + 1} ratio (${ratios[i].toFixed(3)}) is not shorter than ` +
        `Gear ${i} ratio (${ratios[i - 1].toFixed(3)})`
      );
    }
  }

  return {
    valid: warnings.length === 0,
    warnings
  };
}

/**
 * Calculate optimal shift points based on power curve estimation
 * Uses a simplified power curve model: power peaks at peakTorqueRpm (or 70% redline)
 * and drops linearly to redline
 * @param ratios - Gear ratios
 * @param redlineRpm - Engine redline
 * @param peakTorqueRpm - Peak torque RPM (optional, defaults to 70% redline)
 * @returns Array of optimal shift points per gear
 */
export function calculateShiftPoints(
  ratios: number[],
  redlineRpm: number,
  peakTorqueRpm?: number
): ShiftPointResult[] {
  const peakRpm = peakTorqueRpm ?? Math.round(redlineRpm * 0.7);
  const results: ShiftPointResult[] = [];

  for (let i = 0; i < ratios.length - 1; i++) {
    const currentRatio = ratios[i];
    const nextRatio = ratios[i + 1];
    const ratioStep = currentRatio / nextRatio;

    // Optimal shift: shift when power in current gear equals power in next gear
    // Using simplified model: power ~ torque * RPM, torque drops linearly after peak
    let bestShiftRpm = redlineRpm;
    let bestPowerDiff = Infinity;

    // Search for optimal shift point
    for (let shiftRpm = peakRpm; shiftRpm <= redlineRpm; shiftRpm += 50) {
      const nextGearRpm = shiftRpm / ratioStep;

      // Simplified power curve: linear from peak to redline
      const powerCurrent = estimatePower(shiftRpm, peakRpm, redlineRpm);
      const powerNext = estimatePower(nextGearRpm, peakRpm, redlineRpm);

      const powerDiff = Math.abs(powerCurrent - powerNext);
      if (powerDiff < bestPowerDiff) {
        bestPowerDiff = powerDiff;
        bestShiftRpm = shiftRpm;
      }
    }

    const nextGearRpm = bestShiftRpm / ratioStep;
    results.push({
      gear: i + 1,
      optimalShiftRpm: bestShiftRpm,
      nextGearRpm,
      powerAtShift: estimatePower(bestShiftRpm, peakRpm, redlineRpm),
      powerAtNextGear: estimatePower(nextGearRpm, peakRpm, redlineRpm)
    });
  }

  return results;
}

/**
 * Estimate normalized power at given RPM (0-1 scale)
 * @param rpm - Current RPM
 * @param peakRpm - Peak torque RPM
 * @param redlineRpm - Redline RPM
 * @returns Normalized power estimate
 */
function estimatePower(rpm: number, peakRpm: number, redlineRpm: number): number {
  if (rpm <= peakRpm) {
    // Rising to peak
    return rpm / peakRpm;
  }
  // Falling from peak to redline
  return 1 - (rpm - peakRpm) / (redlineRpm - peakRpm) * 0.3; // 30% drop at redline
}

/**
 * Calculate optimal final drive for target top speed
 * @param targetSpeedKmh - Target top speed in km/h
 * @param redlineRpm - Engine redline RPM
 * @param tireCircumference - Tire circumference in meters
 * @param topGearRatio - Top gear ratio
 * @returns Final drive result
 */
export function calculateOptimalFinalDrive(
  targetSpeedKmh: number,
  redlineRpm: number,
  tireCircumference: number,
  topGearRatio: number
): FinalDriveResult {
  const warnings: string[] = [];

  if (targetSpeedKmh <= 0 || redlineRpm <= 0 || tireCircumference <= 0 || topGearRatio <= 0) {
    return {
      finalDrive: 0,
      topSpeed: 0,
      rpmAtTopSpeed: 0,
      warnings: ["Invalid input parameters"]
    };
  }

  // finalDrive = (RPM * circumference * 60) / (ratio * speed * 1000)
  const finalDrive = (redlineRpm * tireCircumference * 60) / (topGearRatio * targetSpeedKmh * 1000);

  const clampedFinalDrive = Math.max(FH6_FINAL_DRIVE_MIN, Math.min(FH6_FINAL_DRIVE_MAX, finalDrive));

  if (clampedFinalDrive !== finalDrive) {
    warnings.push(
      `Calculated final drive ${finalDrive.toFixed(3)} clamped to FH6 limits ` +
      `(${FH6_FINAL_DRIVE_MIN}-${FH6_FINAL_DRIVE_MAX})`
    );
  }

  const actualTopSpeed = speedAtRpm(topGearRatio, clampedFinalDrive, tireCircumference, redlineRpm);
  const rpmAtTopSpeed = rpmAtSpeed(topGearRatio, clampedFinalDrive, tireCircumference, actualTopSpeed);

  return {
    finalDrive: clampedFinalDrive,
    topSpeed: actualTopSpeed,
    rpmAtTopSpeed,
    warnings
  };
}

/**
 * Main function: Calculate comprehensive gearing metrics
 * @param input - Gearing input parameters
 * @returns Complete gearing analysis result
 */
export function calculateGearingMetrics(input: GearingInput): GearingResult {
  const {
    ratios,
    finalDrive,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    redlineRpm,
    peakTorqueRpm,
    maxSpeed,
    units
  } = input;

  const warnings: string[] = [];
  const validation = validateGearRatios(ratios, finalDrive);
  warnings.push(...validation.warnings);

  const circumference = calculateTireCircumference(tireWidth, tireAspectRatio, rimDiameter);
  const shiftPoints = calculateShiftPoints(ratios, redlineRpm, peakTorqueRpm);

  const gears: GearMetrics[] = ratios.map((ratio, index) => {
    const gearNumber = index + 1;
    const speedAtRedline = speedAtRpm(ratio, finalDrive, circumference, redlineRpm);

    let speedAtPeakTorque: number | undefined;
    if (peakTorqueRpm) {
      speedAtPeakTorque = speedAtRpm(ratio, finalDrive, circumference, peakTorqueRpm);
    }

    let rpmDropOnUpshift: number | undefined;
    let optimalShiftRpm: number | undefined;

    if (index < ratios.length - 1) {
      const nextRatio = ratios[index + 1];
      rpmDropOnUpshift = calculateRpmDrop(ratio, nextRatio, redlineRpm);
      optimalShiftRpm = shiftPoints[index]?.optimalShiftRpm;
    }

    let rpmAtMaxSpeed: number | undefined;
    if (maxSpeed) {
      rpmAtMaxSpeed = rpmAtSpeed(ratio, finalDrive, circumference, maxSpeed);
    }

    return {
      gear: gearNumber,
      ratio,
      speedAtRedline,
      speedAtPeakTorque,
      rpmDropOnUpshift,
      optimalShiftRpm,
      rpmAtMaxSpeed
    };
  });

  // Calculate theoretical top speed in top gear
  const topGearRatio = ratios[ratios.length - 1];
  const topSpeed = speedAtRpm(topGearRatio, finalDrive, circumference, redlineRpm);
  const topGearRpmAtMaxSpeed = maxSpeed
    ? rpmAtSpeed(topGearRatio, finalDrive, circumference, maxSpeed)
    : redlineRpm;

  // Check if gears were reduced (some FH6 cars have fewer gears)
  const gearsWereReduced = ratios.length < 6;

  if (gearsWereReduced) {
    warnings.push(`Only ${ratios.length} gears provided (FH6 supports up to 6)`);
  }

  // Add unit conversion note
  if (units === "imperial") {
    warnings.push("Results in km/h; convert to mph by dividing by 1.60934");
  }

  return {
    gears,
    finalDrive,
    topSpeed,
    topGearRpmAtMaxSpeed,
    gearsWereReduced,
    warnings
  };
}

/**
 * Convert km/h to mph
 */
export function kmhToMph(kmh: number): number {
  return kmh / 1.60934;
}

/**
 * Convert mph to km/h
 */
export function mphToKmh(mph: number): number {
  return mph * 1.60934;
}

/**
 * Format gearing result for display
 * @param result - Gearing result
 * @param units - Display units
 * @returns Formatted string
 */
export function formatGearingResult(result: GearingResult, units: "metric" | "imperial" = "metric"): string {
  const lines: string[] = [];
  const speedUnit = units === "imperial" ? "mph" : "km/h";

  lines.push(`Final Drive: ${result.finalDrive.toFixed(3)}`);
  lines.push(`Theoretical Top Speed: ${result.topSpeed.toFixed(1)} ${speedUnit}`);
  lines.push(`Top Gear RPM at Max Speed: ${Math.round(result.topGearRpmAtMaxSpeed)}`);
  lines.push("");

  lines.push("Gear | Ratio | Redline | Peak Tq | Shift | Drop | MaxSpd RPM");
  lines.push("-----|-------|---------|---------|-------|------|-----------");

  result.gears.forEach(g => {
    const redlineSpeed = units === "imperial" ? kmhToMph(g.speedAtRedline) : g.speedAtRedline;
    const peakSpeed = g.speedAtPeakTorque
      ? (units === "imperial" ? kmhToMph(g.speedAtPeakTorque) : g.speedAtPeakTorque)
      : "-";
    const shift = g.optimalShiftRpm ? g.optimalShiftRpm.toString() : "-";
    const drop = g.rpmDropOnUpshift ? Math.round(g.rpmDropOnUpshift).toString() : "-";
    const maxRpm = g.rpmAtMaxSpeed ? Math.round(g.rpmAtMaxSpeed).toString() : "-";

    lines.push(
      `${g.gear.toString().padStart(4)} | ` +
      `${g.ratio.toFixed(3).padStart(5)} | ` +
      `${redlineSpeed.toFixed(1).padStart(7)} | ` +
      `${typeof peakSpeed === "number" ? peakSpeed.toFixed(1).padStart(7) : peakSpeed.padStart(7)} | ` +
      `${shift.padStart(5)} | ` +
      `${drop.padStart(4)} | ` +
      `${maxRpm.padStart(9)}`
    );
  });

  if (result.warnings.length > 0) {
    lines.push("");
    lines.push("Warnings:");
    result.warnings.forEach(w => lines.push(`  - ${w}`));
  }

  return lines.join("\n");
}

export default {
  calculateGearingMetrics,
  calculateOptimalFinalDrive,
  calculateShiftPoints,
  validateGearRatios,
  calculateTireCircumference,
  speedAtRpm,
  rpmAtSpeed,
  calculateRpmDrop,
  kmhToMph,
  mphToKmh,
  formatGearingResult,
  FH6_RATIO_MIN,
  FH6_RATIO_MAX,
  FH6_FINAL_DRIVE_MIN,
  FH6_FINAL_DRIVE_MAX
};
