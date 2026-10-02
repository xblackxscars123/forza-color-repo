import { calcTune } from '../tune-engine'
import {
  LBF_PER_IN_TO_N_PER_M,
  LB_PER_IN_TO_KGF_PER_MM,
  KGF_PER_MM_TO_N_PER_MM,
  lbPerInToKgfPerMm,
  kgfPerMmToLbPerIn,
  kgfPerMmToNPerMm,
  nPerMmToKgfPerMm,
  lbPerInToNPerMm,
  nPerMmToLbPerIn,
  convertSpringRate,
  clampSpringRate,
  SPRING_LIMITS,
  parseSpringDisplayToNm,
  tuneDisplayToLbPerIn,
} from '../springUnits'

/**
 * Relative-tolerance assertion. A 10x error is a factor of 10, so a sub-1%
 * tolerance catches it with enormous margin while still absorbing the engine's
 * display rounding (toFixed(1) on lb/in and N/mm, toFixed(2) on kgf/mm).
 */
function expectRelClose(actual: number, expected: number, relTol = 0.005, label = 'value') {
  const rel = Math.abs(actual - expected) / Math.abs(expected)
  if (rel >= relTol) {
    throw new Error(
      `${label}: expected ${expected}, got ${actual} (relative error ${(rel * 100).toFixed(4)}% >= ${(relTol * 100).toFixed(4)}% tolerance)`
    )
  }
}

describe('springUnits - Springs page display string to true SI spring rate', () => {
  describe('A. Ground truth conversions', () => {
    it('parses 1 N/mm engine display to 100 N/m (inverse of (k/1000)*10)', () => {
      // Engine: D = (k / 1000) * 10  ->  k = D * 100.
      // The engine's "N/mm" label is really N/cm, so the 10x is already inside D
      // and must NOT be multiplied in a second time.
      expect(parseSpringDisplayToNm('1 N/mm')).toBe(100)
      expect(parseSpringDisplayToNm('1 n/mm')).toBe(100)
      expect(parseSpringDisplayToNm('70.0 N/mm')).toBe(7000)
    })

    it('parses 1000 lbs/in to 175126.835 N/m (correct imperial, no 10x involved)', () => {
      // 1 lbf/in = 1 lbf per 0.0254 m = 4.4482216152605 / 0.0254 = 175.126835 N/m
      expect(parseSpringDisplayToNm('1000 lbs/in')).toBeCloseTo(175126.835, 3)
    })

    it('parses 1 kgf/mm engine display to 980.665 N/m (inverse of (k/9806.65)*10)', () => {
      // Engine: D = (k / 9806.65) * 10  ->  k = D * 980.665 = D * 100 * 9.80665
      expect(parseSpringDisplayToNm('1 kgf/mm')).toBeCloseTo(980.665, 9)
      expect(parseSpringDisplayToNm('70.0 kgf/mm')).toBeCloseTo(68646.55, 6)
    })

    it('treats lb/in, lbs/in and lbf/in as the same unit, with no fall-through', () => {
      const expected = 398 * LBF_PER_IN_TO_N_PER_M
      expect(parseSpringDisplayToNm('398 lb/in')).toBeCloseTo(expected, 9)
      expect(parseSpringDisplayToNm('398 lbs/in')).toBeCloseTo(expected, 9)
      expect(parseSpringDisplayToNm('398 lbf/in')).toBeCloseTo(expected, 9)
      expect(parseSpringDisplayToNm('398 LB/IN')).toBeCloseTo(expected, 9)
      expect(parseSpringDisplayToNm('398 LBS/IN')).toBeCloseTo(expected, 9)
    })

    it('returns null for input that is not a usable spring display string', () => {
      expect(parseSpringDisplayToNm(42 as unknown as string)).toBeNull()
      expect(parseSpringDisplayToNm(null as unknown as string)).toBeNull()
      expect(parseSpringDisplayToNm(undefined as unknown as string)).toBeNull()
      expect(parseSpringDisplayToNm({} as unknown as string)).toBeNull()
      // no number at all
      expect(parseSpringDisplayToNm('lbs/in')).toBeNull()
      expect(parseSpringDisplayToNm('   ')).toBeNull()
      expect(parseSpringDisplayToNm('abc lbs/in')).toBeNull()
      // zero and negative rates are not physically meaningful
      expect(parseSpringDisplayToNm('0 lbs/in')).toBeNull()
      expect(parseSpringDisplayToNm('0 N/mm')).toBeNull()
      expect(parseSpringDisplayToNm('-5 lbs/in')).toBeNull()
      expect(parseSpringDisplayToNm('-1.5 kgf/mm')).toBeNull()
    })

    it('reads a string with an unrecognised unit suffix as imperial lb/in', () => {
      // Documented fallback: no recognised suffix means the display is imperial.
      // ("398 lb/in" itself matches the explicit lb/in branch above.)
      expect(parseSpringDisplayToNm('398 N/cm')).toBeCloseTo(398 * LBF_PER_IN_TO_N_PER_M, 9)
      expect(parseSpringDisplayToNm('398')).toBeCloseTo(398 * LBF_PER_IN_TO_N_PER_M, 9)
    })

    it('tuneDisplayToLbPerIn("398 lbs/in") is ~398, not 39.8', () => {
      // This is the exact case that shipped broken (a blanket /10 made every
      // imperial spring read 10x too soft).
      expect(tuneDisplayToLbPerIn('398 lbs/in')).toBeCloseTo(398, 1)
      expectRelClose(tuneDisplayToLbPerIn('398 lbs/in')!, 398, 0.001, 'lbPerIn')
    })

    it('tuneDisplayToLbPerIn recovers the same lb/in for every engine unit', () => {
      // 398 lb/in = 69700 N/m, which the engine displays as 71.1 "kgf/mm"
      // and 697.0 "n/mm" (its metric strings are really kgf/cm and N/cm).
      const fromLbs = tuneDisplayToLbPerIn('398.0 lb/in')!
      const fromKgf = tuneDisplayToLbPerIn('71.1 kgf/mm')!
      const fromN = tuneDisplayToLbPerIn('697.0 n/mm')!
      expectRelClose(fromLbs, 398, 0.001, 'lb/in')
      expectRelClose(fromKgf, fromLbs, 0.005, 'kgf/mm')
      expectRelClose(fromN, fromLbs, 0.005, 'N/mm')
    })
  })

  describe('A. Pure converters', () => {
    it('exposes the exact documented constants', () => {
      expect(LB_PER_IN_TO_KGF_PER_MM).toBe(55.997)
      expect(KGF_PER_MM_TO_N_PER_MM).toBe(9.80665)
      expect(LBF_PER_IN_TO_N_PER_M).toBe(175.126835)
    })

    it('lbPerInToKgfPerMm(55.997) is exactly 1', () => {
      expect(lbPerInToKgfPerMm(55.997)).toBe(1)
      expect(lbPerInToKgfPerMm(LB_PER_IN_TO_KGF_PER_MM)).toBe(1)
    })

    it('converts between lb/in, kgf/mm and N/mm', () => {
      // 1 lb/in = 1/55.997 kgf/mm = 0.01785810 kgf/mm = 0.1751281 N/mm.
      // Note lbPerInToNPerMm routes through the rounded 55.997 constant, so it
      // lands 7e-6 (relative) away from the exact 175.126835/1000. That is a
      // known rounding gap, orders of magnitude below the 10x failure mode.
      expect(lbPerInToKgfPerMm(1)).toBeCloseTo(0.0178581, 7)
      expect(lbPerInToNPerMm(1)).toBeCloseTo(0.1751281, 7)
      expectRelClose(lbPerInToNPerMm(1), LBF_PER_IN_TO_N_PER_M / 1000, 1e-4, '1 lb/in in N/mm')
      expect(kgfPerMmToLbPerIn(1)).toBeCloseTo(55.997, 9)
      expect(kgfPerMmToNPerMm(1)).toBeCloseTo(9.80665, 9)
      expect(nPerMmToKgfPerMm(1)).toBeCloseTo(1 / 9.80665, 12)
    })

    it('round trips lb/in -> kgf/mm -> lb/in losslessly within float tolerance', () => {
      for (const value of [50, 100, 398, 800, 2000]) {
        const there = lbPerInToKgfPerMm(value)
        const back = kgfPerMmToLbPerIn(there)
        expectRelClose(back, value, 1e-12, `${value} lb/in`)
      }
    })

    it('round trips every unit pair through convertSpringRate', () => {
      const units = ['lbs/in', 'kgf/mm', 'N/mm'] as const
      for (const from of units) {
        for (const to of units) {
          if (from === to) {
            expect(convertSpringRate(398, from, to)).toBe(398)
            continue
          }
          const there = convertSpringRate(398, from, to)
          const back = convertSpringRate(there, to, from)
          expectRelClose(back, 398, 1e-9, `${from} -> ${to}`)
        }
      }
    })
  })

  describe('B. Engine round trip: calcTune display -> true N/m', () => {
    // Same shape as lib/utils/__tests__/tune-engine.test.ts baseState. The
    // engine reads units.springs verbatim, so its metric branches are reached
    // with the engine's own lowercase 'n/mm' and 'kgf/mm' strings.
    const baseState = {
      tuneId: 'Race',
      driveType: 'RWD',
      surface: 'Road',
      inputDevice: 'controller',
      weight: 1500,
      weightDist: 52,
      redlineRpm: 7000,
      peakTorqueRpm: 5000,
      maxTorque: 400,
      topspeed: 250,
      gears: 6,
      tireWF: '275/35R19',
      tireWR: '275/35R19',
      compound: 'Sport',
      hasAero: true,
      aeroF: 200,
      aeroR: 200,
      dragCd: 0.3,
      pi: 700,
      carClass: 'A',
      units: { weight: 'kg', pressure: 'psi', speed: 'kmh', springs: 'lb/in' },
      feelBalance: 50,
      feelAggression: 50,
      stockFd: 3.5,
      stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
      includeGearing: true,
      dragDist: 'quarter',
    }

    function springDisplay(springsUnit: string, key: 'Front Spring' | 'Rear Spring'): string {
      const result = calcTune({
        ...baseState,
        units: { ...baseState.units, springs: springsUnit },
      })
      const row = result.Springs.values.find(v => v.key === key)
      expect(row).toBeDefined()
      return row!.value
    }

    function springNm(springsUnit: string, key: 'Front Spring' | 'Rear Spring'): number {
      const nm = parseSpringDisplayToNm(springDisplay(springsUnit, key))
      expect(nm).not.toBeNull()
      return nm!
    }

    it('all three engine unit settings recover the same front spring rate', () => {
      const fromLbs = springNm('lb/in', 'Front Spring')
      const fromKgf = springNm('kgf/mm', 'Front Spring')
      const fromN = springNm('n/mm', 'Front Spring')

      expectRelClose(fromLbs, fromKgf, 0.005, 'front lb/in vs kgf/mm')
      expectRelClose(fromLbs, fromN, 0.005, 'front lb/in vs n/mm')
    })

    it('all three engine unit settings recover the same rear spring rate', () => {
      const fromLbs = springNm('lb/in', 'Rear Spring')
      const fromKgf = springNm('kgf/mm', 'Rear Spring')
      const fromN = springNm('n/mm', 'Rear Spring')

      expectRelClose(fromLbs, fromKgf, 0.005, 'rear lb/in vs kgf/mm')
      expectRelClose(fromLbs, fromN, 0.005, 'rear lb/in vs n/mm')
    })

    it('recovered front rate is physically plausible for the corner mass and frequency', () => {
      // eff_cwFL = 1500 kg * 0.52 * 0.5 + 200 kg aero * 0.52 * 0.5 = 442 kg
      const effCornerMassKg = 442
      // baseFreq(PI 700) = 2.9146 Hz, Race front multiplier 1.1
      const expectedHz = (7.35e-7 * Math.pow(700 - 100, 2) + 2.65) * 1.1

      const kNm = springNm('lb/in', 'Front Spring')

      // k = m * (2*pi*f)^2, re-derived independently of the engine
      const kFromPhysics = effCornerMassKg * Math.pow(2 * Math.PI * expectedHz, 2)
      expectRelClose(kNm, kFromPhysics, 0.005, 'front k vs k = m(2*pi*f)^2')

      // Sanity on the magnitudes themselves, so a silently absurd parse fails
      // even if all three units happened to agree.
      const lbPerIn = nPerMmToLbPerIn(kNm / 1000)
      expect(lbPerIn).toBeGreaterThanOrEqual(50)
      expect(lbPerIn).toBeLessThanOrEqual(2000)

      // Natural frequency implied by the recovered spring rate on that corner
      const impliedHz = Math.sqrt(kNm / effCornerMassKg) / (2 * Math.PI)
      expect(impliedHz).toBeGreaterThan(2)
      expect(impliedHz).toBeLessThan(5)
    })

    it('recovered rear rate is physically plausible for the corner mass and frequency', () => {
      // eff_cwRL = 1500 kg * 0.48 * 0.5 + 200 kg aero * 0.48 * 0.5 = 408 kg
      const effCornerMassKg = 408
      const expectedHz = (7.35e-7 * Math.pow(700 - 100, 2) + 2.65) * 1.01

      const kNm = springNm('lb/in', 'Rear Spring')
      const kFromPhysics = effCornerMassKg * Math.pow(2 * Math.PI * expectedHz, 2)
      expectRelClose(kNm, kFromPhysics, 0.005, 'rear k vs k = m(2*pi*f)^2')

      const lbPerIn = nPerMmToLbPerIn(kNm / 1000)
      expect(lbPerIn).toBeGreaterThanOrEqual(50)
      expect(lbPerIn).toBeLessThanOrEqual(2000)

      const impliedHz = Math.sqrt(kNm / effCornerMassKg) / (2 * Math.PI)
      expect(impliedHz).toBeGreaterThan(2)
      expect(impliedHz).toBeLessThan(5)
    })
  })

  describe('C. clampSpringRate sanity', () => {
    // The regression that shipped: the metric limits were compared against
    // 10x-inflated values, so every metric spring past ~200 lb/in pinned to the
    // ceiling. A ~398 lb/in coil is a normal street/track spring and must pass
    // through every unit untouched.
    const LB_PER_IN = 398

    it('does not pin a 398 lb/in street spring in any unit', () => {
      const asLbs = LB_PER_IN
      const asKgf = lbPerInToKgfPerMm(LB_PER_IN)
      const asN = lbPerInToNPerMm(LB_PER_IN)

      expect(clampSpringRate(asLbs, 'lbs/in')).toBe(asLbs)
      expect(clampSpringRate(asKgf, 'kgf/mm')).toBe(asKgf)
      expect(clampSpringRate(asN, 'N/mm')).toBe(asN)
    })

    it('keeps the documented per-unit limits consistent with the lb/in source range', () => {
      expect(SPRING_LIMITS['lbs/in']).toEqual({ min: 50, max: 2000 })
      expect(SPRING_LIMITS['kgf/mm'].min).toBeCloseTo(50 / LB_PER_IN_TO_KGF_PER_MM, 9)
      expect(SPRING_LIMITS['kgf/mm'].max).toBeCloseTo(2000 / LB_PER_IN_TO_KGF_PER_MM, 9)
      expect(SPRING_LIMITS['N/mm'].min).toBeCloseTo(lbPerInToNPerMm(50), 9)
      expect(SPRING_LIMITS['N/mm'].max).toBeCloseTo(lbPerInToNPerMm(2000), 9)
    })

    it('still clamps genuinely out-of-range rates to the per-unit limits', () => {
      expect(clampSpringRate(1, 'lbs/in')).toBe(SPRING_LIMITS['lbs/in'].min)
      expect(clampSpringRate(99999, 'lbs/in')).toBe(SPRING_LIMITS['lbs/in'].max)
      expect(clampSpringRate(0.1, 'kgf/mm')).toBe(SPRING_LIMITS['kgf/mm'].min)
      expect(clampSpringRate(99999, 'kgf/mm')).toBe(SPRING_LIMITS['kgf/mm'].max)
      expect(clampSpringRate(1, 'N/mm')).toBe(SPRING_LIMITS['N/mm'].min)
      expect(clampSpringRate(99999, 'N/mm')).toBe(SPRING_LIMITS['N/mm'].max)
    })

    it('every in-range lb/in spring survives the clamp in all three units', () => {
      for (const value of [100, 200, 398, 500, 800, 1200, 2000]) {
        expect(clampSpringRate(value, 'lbs/in')).toBe(value)
        expect(clampSpringRate(lbPerInToKgfPerMm(value), 'kgf/mm')).toBeCloseTo(
          lbPerInToKgfPerMm(value),
          9
        )
        expect(clampSpringRate(lbPerInToNPerMm(value), 'N/mm')).toBeCloseTo(
          lbPerInToNPerMm(value),
          9
        )
      }
    })
  })
})