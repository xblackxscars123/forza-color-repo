import {
  calculateTireCircumference,
  speedAtRpm,
  rpmAtSpeed,
  calculateRpmDrop,
  calculateGearingMetrics,
  calculateOptimalFinalDrive,
  calculateShiftPoints,
  validateGearRatios,
  kmhToMph,
  mphToKmh,
} from '../gearing';

describe('gearing utilities', () => {
  describe('calculateTireCircumference', () => {
    it('calculates correct circumference for 275/35R19', () => {
      const circ = calculateTireCircumference(275, 35, 19);
      expect(circ).toBeCloseTo(2.121, 2);
    });

    it('calculates correct circumference for 265/35R20', () => {
      const circ = calculateTireCircumference(265, 35, 20);
      expect(circ).toBeCloseTo(2.179, 2);
    });
  });

  describe('speedAtRpm / rpmAtSpeed round-trip', () => {
    it('maintains precision round-trip', () => {
      const ratio = 3.31;
      const fd = 3.44;
      const circ = 2.121;
      const rpm = 8000;
      const speed = speedAtRpm(ratio, fd, circ, rpm);
      const backRpm = rpmAtSpeed(ratio, fd, circ, speed);
      expect(backRpm).toBeCloseTo(rpm, 0);
    });
  });

  describe('calculateRpmDrop', () => {
    it('calculates correct RPM drop on upshift', () => {
      const drop = calculateRpmDrop(3.31, 2.05, 8000);
      expect(drop).toBeCloseTo(3045, 0);
    });
  });

  describe('kmhToMph / mphToKmh', () => {
    it('converts correctly', () => {
      expect(kmhToMph(100)).toBeCloseTo(62.137, 2);
      expect(mphToKmh(62.137)).toBeCloseTo(100, 2);
    });
  });

  describe('calculateGearingMetrics', () => {
    it('calculates Porsche 911 GT3 RS gearing correctly', () => {
      const input = {
        ratios: [3.31, 2.05, 1.47, 1.13, 0.92, 0.78],
        finalDrive: 3.44,
        tireWidth: 265,
        tireAspectRatio: 35,
        rimDiameter: 20,
        redlineRpm: 9000,
        peakTorqueRpm: 6000,
        units: 'metric' as const,
      };
      const result = calculateGearingMetrics(input);

      expect(result.gears).toHaveLength(6);
      expect(result.finalDrive).toBe(3.44);
      expect(result.topSpeed).toBeGreaterThan(300);

      expect(result.gears[0].speedAtRedline).toBeCloseTo(103.3, 0.5);
      expect(result.gears[5].speedAtRedline).toBeCloseTo(438.47, 1);

      expect(result.gears[0].rpmDropOnUpshift).toBeGreaterThan(2500);
      expect(result.gears[0].rpmDropOnUpshift).toBeLessThan(4000);

      expect(result.gears[0].optimalShiftRpm).toBe(7850);
    });

    it('handles missing peakTorqueRpm', () => {
      const input = {
        ratios: [3.5, 2.2, 1.5, 1.1, 0.9, 0.75],
        finalDrive: 3.5,
        tireWidth: 275,
        tireAspectRatio: 35,
        rimDiameter: 19,
        redlineRpm: 7000,
        units: 'metric' as const,
      };
      const result = calculateGearingMetrics(input);
      expect(result.gears).toHaveLength(6);
      expect(result.gears[0].optimalShiftRpm).toBeGreaterThan(0);
    });
  });

  describe('calculateOptimalFinalDrive', () => {
    it('finds optimal FD for target top speed', () => {
      const result = calculateOptimalFinalDrive(320, 8000, 2.121, 0.78);
      expect(result.finalDrive).toBeCloseTo(4.08, 0.1);
    });
  });

  describe('calculateShiftPoints', () => {
    it('calculates shift points near peak torque', () => {
      const ratios = [3.5, 2.2, 1.5, 1.1, 0.9];
      const shifts = calculateShiftPoints(ratios, 7000, 4500);
      expect(shifts).toHaveLength(4);
      expect(shifts[0].optimalShiftRpm).toBeGreaterThan(4500);
    });

    it('falls back to 70% redline when no peak torque', () => {
      const ratios = [3.5, 2.2, 1.5];
      const shifts = calculateShiftPoints(ratios, 7000);
      expect(shifts[0].optimalShiftRpm).toBeGreaterThan(4900);
    });
  });

  describe('validateGearRatios', () => {
    it('passes valid ratios', () => {
      const result = validateGearRatios([3.5, 2.2, 1.5, 1.1, 0.9], 3.5);
      expect(result.valid).toBe(true);
      expect(result.warnings).toHaveLength(0);
    });

    it('fails out-of-range gear ratio', () => {
      const result = validateGearRatios([7.0, 2.2, 1.5], 3.5);
      expect(result.valid).toBe(false);
      expect(result.warnings.some(w => w.includes('Gear 1'))).toBe(true);
    });

    it('fails out-of-range final drive', () => {
      const result = validateGearRatios([3.5, 2.2], 7.0);
      expect(result.valid).toBe(false);
      expect(result.warnings.some(w => w.includes('Final drive'))).toBe(true);
    });
  });
});
