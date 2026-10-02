import { calcTune } from '../tune-engine'
import { parseSpringDisplayToNm } from '../springUnits'

// ─── PURPOSE ──────────────────────────────────────────────────────────────────
// Every existing tune-engine test pins `units: { weight: 'kg', speed: 'kmh' }`, so
// the imperial branches of the engine are never executed:
//
//   tune-engine.ts:153  weight / 2.205    (lbs   -> kg)
//   tune-engine.ts:155  maxTorque * 1.356 (lb-ft -> N·m), repeated at :523
//   tune-engine.ts:652  fRide / 2.54      (cm    -> in), and rRide at :656
//   tune-engine.ts:491  topKmh * 1.609    (mph   -> km/h), and the :483 default
//
// Zero coverage on a conversion is what let two 10x spring bugs ship through a
// green suite. These tests assert PHYSICAL relationships — the imperial path and
// the metric path must describe the same car, and a display string must equal
// its known conversion — never a snapshot of today's output.

/**
 * Relative-tolerance assertion. The engine rounds every spring display value
 * (toFixed(1) for lb/in and N/mm, toFixed(2) for kgf/mm), and an imperial ->
 * metric round trip carries ~1e-16 float noise, so exact equality is the wrong
 * tool. 0.5% relative absorbs both while still failing loudly on a 10x error,
 * which sits 990% away.
 */
const REL_TOLERANCE = 0.005

function expectRelClose(actual: number, expected: number, label: string) {
  if (!Number.isFinite(actual)) {
    throw new Error(`${label}: produced non-finite ${actual}, expected ~${expected}`)
  }
  const rel = Math.abs(actual - expected) / Math.abs(expected)
  if (rel > REL_TOLERANCE) {
    throw new Error(
      `${label}: ${actual} vs expected ${expected} — ` +
        `${(rel * 100).toFixed(2)}% relative error exceeds ${(REL_TOLERANCE * 100).toFixed(2)}%`
    )
  }
}

// ─── STATE FIXTURE ────────────────────────────────────────────────────────────
// Mirrors lib/utils/__tests__/tune-engine.test.ts so both suites describe the
// same car. Metric car: 1500 kg / 400 N·m / 250 km/h.
const metricState = {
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

// Conversion factors the engine itself uses (tune-engine.ts:153-155, 491).
// Reference car: 1500 kg, 400 N·m, 250 km/h.
const KG_PER_LB = 2.205 // engine divides the lb figure by this to get kg
const NM_PER_LBFT = 1.356 // engine multiplies lb-ft by this to get N·m
const KMH_PER_MPH = 1.609 // engine multiplies mph by this to get km/h
const CM_PER_IN = 2.54 // engine divides cm by this to get inches

const REFERENCE = {
  weightKg: 1500,
  torqueNm: 400,
  topSpeedKmh: 250,
}

// ─── OUTPUT HELPERS ───────────────────────────────────────────────────────────
function row(page: any, key: string): { key: string; value: string } {
  const found = (page?.values || []).find((v: any) => v.key === key)
  if (!found) throw new Error(`calcTune output is missing key "${key}"`)
  return found
}

function value(page: any, key: string): string {
  return row(page, key).value
}

function num(page: any, key: string): number {
  const raw = value(page, key)
  const parsed = parseFloat(raw)
  if (!Number.isFinite(parsed)) throw new Error(`"${key}" is not numeric: "${raw}"`)
  return parsed
}

function gearingOf(result: any): Array<{ key: string; value: string }> {
  if (!result.Gearing) throw new Error('calcTune produced no gearing section')
  return result.Gearing.values as Array<{ key: string; value: string }>
}
/**
 * Unit-independent physical readout of a tune: spring rates, damping, ARB,
 * alignment, pressures, brakes, diff and gearing. Deliberately EXCLUDES ride
 * height and aero downforce display, whose strings change unit with
 * `units.weight` while the underlying physical value does not.
 */
function physicalReadout(result: any): Record<string, number> {
  const out: Record<string, number> = {}
  const sections: Array<[string, any, string[]]> = [
    ['Springs', result.Springs, ['Front Spring', 'Rear Spring']],
    [
      'Damping',
      result.Damping,
      ['Front Rebound', 'Rear Rebound', 'Front Bump', 'Rear Bump'],
    ],
    ['ARB', result['Antiroll Bars'], ['Front ARB', 'Rear ARB']],
    [
      'Alignment',
      result.Alignment,
      ['Front Camber', 'Rear Camber', 'Front Toe', 'Rear Toe', 'Front Caster'],
    ],
    ['Tires', result.Tires, ['Front Pressure', 'Rear Pressure']],
    ['Brake', result.Brake, ['Brake Balance', 'Brake Pressure', 'Trail Brake Rating']],
  ]
  for (const [, page, keys] of sections) {
    for (const key of keys) out[key] = num(page, key)
  }
  for (const v of result.Differential.values as Array<{ key: string; value: string }>) {
    out[`Diff ${v.key}`] = num({ values: [v] }, v.key)
  }
  for (const v of gearingOf(result)) {
    out[`Gearing ${v.key}`] = parseFloat(v.value)
  }
  return out
}

/** Assert two tunes describe the same physical car. */
function expectSamePhysicalTune(imperial: any, metric: any, label: string) {
  const a = physicalReadout(imperial)
  const b = physicalReadout(metric)
  const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)])).sort()
  expect(keys.length).toBeGreaterThan(10) // guards against both readouts collapsing to {}
  for (const key of keys) {
    expectRelClose(a[key], b[key], `${label} / ${key}`)
  }
}

describe('Tune Engine - Imperial conversions', () => {
  // ─── 1. WEIGHT: lbs input must divide by 2.205 to recover kg ───────────────
  describe('Weight unit lbs (tune-engine.ts:153 weight / 2.205)', () => {
    const lbsState = {
      ...metricState,
      weight: REFERENCE.weightKg * KG_PER_LB, // 1500 kg -> 3307.5 lb
      // The engine reads torque in the SAME unit as weight (tune-engine.ts:155),
      // so the imperial equivalent of this car carries 400 N·m as 294.985 lb·ft.
      // This keeps every mass-driven value comparable; the torque factor itself
      // is pinned separately in the lb-ft describe block below.
      maxTorque: REFERENCE.torqueNm / NM_PER_LBFT,
      units: { ...metricState.units, weight: 'lbs' },
    }

    it('generates the same physical tune from lb input as from the kg equivalent', () => {
      // The engine must divide the lb figure by 2.205 to recover 1500 kg. If it
      // multiplied instead, corner mass would be 4.86x too high and every spring
      // rate would come out ~4.86x stiff.
      const imperial = calcTune(lbsState)
      const metric = calcTune(metricState)
      expectSamePhysicalTune(imperial, metric, '1500 kg car entered as 3307.5 lb')
    })

    it('keeps lbs -> kg arithmetic exact: 3307.5 / 2.205 === 1500', () => {
      // Reference number for the fixture above.
      expect((REFERENCE.weightKg * KG_PER_LB) / KG_PER_LB).toBeCloseTo(REFERENCE.weightKg, 9)
      // Spring rate scales linearly with corner mass, so a 2.205x mass error in
      // either direction is a 2.205x spring error — far outside the tolerance.
      const imperial = calcTune(lbsState)
      const metric = calcTune(metricState)
      expectRelClose(
        num(imperial.Springs, 'Front Spring'),
        num(metric.Springs, 'Front Spring'),
        'Front Spring (lb input vs kg input)'
      )
    })
  })

  // ─── 2. TORQUE: lb-ft input must multiply by 1.356 to recover N·m ───────────
  describe('Torque unit lb-ft (tune-engine.ts:155 and :523 maxTorque * 1.356)', () => {
    const lbftTorque = REFERENCE.torqueNm / NM_PER_LBFT // 400 N·m -> 294.985 lb·ft
    const imperialTorqueState = {
      ...metricState,
      weight: REFERENCE.weightKg * KG_PER_LB,
      maxTorque: lbftTorque,
      units: { ...metricState.units, weight: 'lbs' },
    }

    it('produces the same tune from lb-ft torque as from the N·m equivalent', () => {
      // 294.985 lb-ft * 1.356 = 400.000 N·m. If the engine divided by 1.356 the
      // power-to-weight term (tune-engine.ts:176) would fall from 266.7 to
      // 217.5/1.5 and shift the rear diff lock values.
      const imperial = calcTune(imperialTorqueState)
      const metric = calcTune(metricState)
      expectSamePhysicalTune(imperial, metric, '400 N·m car entered as 294.985 lb·ft')
    })

    it('lands on the same power-to-weight derived diff values', () => {
      // pwr2wt = 400 N·m / 1.5 t = 266.67 N·m/t -> normalised 0.3333, so the RWD
      // branch (tune-engine.ts:456) rounds rear accel to 55 + 0.3333*20 = 62%.
      const imperial = calcTune(imperialTorqueState)
      const metric = calcTune(metricState)
      expect(value(imperial.Differential, 'Rear Accel')).toBe(
        value(metric.Differential, 'Rear Accel')
      )
      expect(value(imperial.Differential, 'Rear Decel')).toBe(
        value(metric.Differential, 'Rear Decel')
      )
    })
    it('caps first gear by the traction limit using the converted torque', () => {
      // The reference Race car never reaches its traction cap, so the second
      // lb-ft conversion (tune-engine.ts:523, the gearing torqueNm2) is invisible
      // there. This 1200 kg / 300 N·m / 12000 rpm 3-speed does:
      //   ratio1_trac_max = (wKg * 9.81 * mu * wheelR * 2.0) / (torqueNm2 * fd)
      //                = (1200 * 9.81 * 0.82 * 0.33755 * 2) / (300 * 5.5) = 3.9496
      // mu = 0.82 (RWD, tune-engine.ts:524) and wheelR = 337.55/1000 m for
      // 275/35R19. Final drive clamps to its 5.5 maximum because the 82 km/h
      // target (100 km/h * 0.82) is slow. Only 1st gear is traction-bound; the
      // upper gears come from safeRatioN and are unaffected.
      const tractionState = {
        ...metricState,
        weight: 1200,
        maxTorque: 300,
        redlineRpm: 12000,
        gears: 3,
        topspeed: 100,
      }
      const imperialTractionState = {
        ...tractionState,
        weight: 1200 * KG_PER_LB,
        maxTorque: 300 / NM_PER_LBFT,
        units: { ...metricState.units, weight: 'lbs' },
      }
      const metric = calcTune(tractionState)
      const imperial = calcTune(imperialTractionState)

      const wheelRadiusM = ((19 * 25.4) / 2 + 275 * (35 / 100)) / 1000
      const finalDrive = num(metric.Gearing, 'Final Drive')
      expect(finalDrive).toBeCloseTo(5.5, 5)
      const expectedFirstGear = (1200 * 9.81 * 0.82 * wheelRadiusM * 2.0) / (300 * finalDrive)

      expectRelClose(
        num(imperial.Gearing, '1st Gear'),
        expectedFirstGear,
        '1st Gear traction cap (lb-ft torque)'
      )
      expectRelClose(
        num(metric.Gearing, '1st Gear'),
        num(imperial.Gearing, '1st Gear'),
        '1st Gear (imperial vs metric)'
      )
    })
  })

  // ─── 3. RIDE HEIGHT: cm / 2.54 must render as inches ───────────────────────
  describe('Ride height imperial display (tune-engine.ts:652 and :656 fRide / 2.54)', () => {
    const imperialState = {
      ...metricState,
      weight: REFERENCE.weightKg * KG_PER_LB,
      units: { ...metricState.units, weight: 'lbs' },
    }

    it('renders Front/Rear Ride Height in inches when weight unit is lbs', () => {
      const imperial = calcTune(imperialState)
      expect(value(imperial.Springs, 'Front Ride Height')).toMatch(/ in$/)
      expect(value(imperial.Springs, 'Rear Ride Height')).toMatch(/ in$/)
    })

    it('inch value equals the cm value divided by 2.54', () => {
      const metric = calcTune(metricState)
      const imperial = calcTune(imperialState)

      // The Race fixture's 15.2 cm clamps to the 15.0 cm slider maximum
      // (tune-engine.ts:254), so 15.0 cm / 2.54 = 5.9055 in -> "5.9 in".
      const cmFront = num(metric.Springs, 'Front Ride Height')
      const cmRear = num(metric.Springs, 'Rear Ride Height')
      expect(value(metric.Springs, 'Front Ride Height')).toMatch(/ cm$/)

      const inFront = num(imperial.Springs, 'Front Ride Height')
      const inRear = num(imperial.Springs, 'Rear Ride Height')
      expectRelClose(inFront, cmFront / CM_PER_IN, 'Front Ride Height in vs cm')
      expectRelClose(inRear, cmRear / CM_PER_IN, 'Rear Ride Height in vs cm')

      // 15.0 cm / 2.54 = 5.9055 in, printed to one decimal as 5.9.
      expect(cmFront).toBeCloseTo(15.0, 5)
      expect(inFront).toBeCloseTo(+(15.0 / CM_PER_IN).toFixed(1), 1)
    })
  })

  // ─── 4. SPEED: mph input must multiply by 1.609 to recover km/h ─────────────
  describe('Speed unit mph (tune-engine.ts:491 topKmh * 1.609)', () => {
    // 250 km/h / 1.609 = 155.376 mph
    const mphState = {
      ...metricState,
      topspeed: REFERENCE.topSpeedKmh / KMH_PER_MPH,
      units: { ...metricState.units, speed: 'mph' },
    }

    it('produces the same gearing as the km/h equivalent car', () => {
      const imperial = calcTune(mphState)
      const metric = calcTune(metricState)
      const a = gearingOf(imperial)
      const b = gearingOf(metric)
      expect(a.map(v => v.key)).toEqual(b.map(v => v.key))
      for (let i = 0; i < b.length; i++) {
        expectRelClose(
          parseFloat(a[i].value),
          parseFloat(b[i].value),
          `Gearing ${b[i].key} (mph vs km/h)`
        )
      }
    })

    it('final drive matches the value derived from the target speed in km/h', () => {
      // First-principles check of the gearing maths (tune-engine.ts:489-512):
      //   275/35R19 -> sidewall 275*0.35 = 96.25 mm
      //   wheel radius = 19*25.4/2 + 96.25 = 337.55 mm
      //   circumference = 2*pi*337.55/1000 = 2.121 m
      //   Race target fraction = 0.82 -> target = 250 * 0.82 = 205 km/h
      //   final drive = (redline*0.9*circ*3.6) / (target*60)
      //             = (7000*0.9*2.121*3.6) / (205*60) = 3.911
      const sidewallMm = 275 * (35 / 100)
      const wheelRadiusMm = (19 * 25.4) / 2 + sidewallMm
      const circumferenceM = (2 * Math.PI * wheelRadiusMm) / 1000
      const targetKmh = REFERENCE.topSpeedKmh * 0.82
      const expectedFinalDrive =
        (metricState.redlineRpm * 0.9 * circumferenceM * 3.6) / (targetKmh * 60)

      const imperial = calcTune(mphState)
      const metric = calcTune(metricState)
      expectRelClose(
        num(imperial.Gearing, 'Final Drive'),
        expectedFinalDrive,
        'Final Drive from mph input'
      )
      expectRelClose(
        num(metric.Gearing, 'Final Drive'),
        expectedFinalDrive,
        'Final Drive from km/h input'
      )
    })
  })

  // ─── 5. SPRING UNITS: six spellings, one physical rate ──────────────────────
  describe('Spring unit spellings (tune-engine.ts:208-216 sUnitNorm)', () => {
    // 'N/mm' (capital N, app/tuneforge/types.ts + springUnits.ts) used to fall
    // through the case-sensitive branches to the imperial default and print a
    // 5.71x-too-soft rate. All six spellings must reach the same physical rate.
    const SPELLINGS = ['N/mm', 'n/mm', 'lb/in', 'lbs/in', 'lbf/in', 'kgf/mm']

    function springRateInNm(spelling: string, key: string): number {
      const result = calcTune({
        ...metricState,
        units: { ...metricState.units, springs: spelling },
      })
      const display = value(result.Springs, key)
      expect(display.endsWith(` ${spelling}`)).toBe(true) // unit label is echoed verbatim
      const nm = parseSpringDisplayToNm(display)
      if (nm === null) throw new Error(`could not parse spring display "${display}"`)
      return nm
    }

    it('resolves every spelling of the spring unit to the same physical rate', () => {
      for (const key of ['Front Spring', 'Rear Spring']) {
        const reference = springRateInNm('lb/in', key)
        for (const spelling of SPELLINGS) {
          expectRelClose(
            springRateInNm(spelling, key),
            reference,
            `${key} physical rate for units.springs='${spelling}'`
          )
        }
      }
    })

    it('imperial display equals the metric display times the known conversion', () => {
      const lbsFront = num(calcTune(metricState).Springs, 'Front Spring')
      const nmmFront = num(
        calcTune({ ...metricState, units: { ...metricState.units, springs: 'N/mm' } }).Springs,
        'Front Spring'
      )
      const kgfFront = num(
        calcTune({ ...metricState, units: { ...metricState.units, springs: 'kgf/mm' } }).Springs,
        'Front Spring'
      )

      // 1 lb/in = 175.127 N/m (springUnits.ts LBF_PER_IN_TO_N_PER_M)
      // 1 game "N/mm"  = 100 N/m      (the game prints N/cm, see calcSpring)
      // 1 game "kgf/mm" = 980.665 N/m (= 100 * 9.80665)
      expectRelClose(nmmFront * 100, lbsFront * 175.127, 'N/mm vs lb/in physical rate')
      expectRelClose(kgfFront * 980.665, lbsFront * 175.127, 'kgf/mm vs lb/in physical rate')
    })
  })

  // ─── 6. MIXED UNITS: lbs weight with km/h speed stays finite and in range ──
  describe('Mixed units (weight lbs + speed kmh)', () => {
    const mixedState = {
      ...metricState,
      weight: REFERENCE.weightKg * KG_PER_LB,
      maxTorque: REFERENCE.torqueNm / NM_PER_LBFT,
      units: { ...metricState.units, weight: 'lbs', speed: 'kmh' },
    }

    it('produces no NaN or Infinity in any displayed value', () => {
      const result = calcTune(mixedState)
      const pages: Array<[string, any]> = [
        ['Tires', result.Tires],
        ['Alignment', result.Alignment],
        ['Springs', result.Springs],
        ['Antiroll Bars', result['Antiroll Bars']],
        ['Damping', result.Damping],
        ['Brake', result.Brake],
        ['Differential', result.Differential],
        ['Gearing', result.Gearing],
        ['Aero', result.Aero],
        ['Build', result.Build],
      ]
      for (const [name, page] of pages) {
        expect(page).toBeTruthy()
        for (const v of page.values as Array<{ key: string; value: string }>) {
          expect(`${name}/${v.key}=${v.value}`).not.toMatch(/NaN|Infinity|undefined/)
        }
      }
    })

    it('keeps every value inside the FH6 slider range', () => {
      const r = calcTune(mixedState)
      // Spring rates are printed in lb/in here because units.springs is unchanged.
      expect(num(r.Springs, 'Front Spring')).toBeGreaterThanOrEqual(50)
      expect(num(r.Springs, 'Front Spring')).toBeLessThanOrEqual(2000)
      expect(num(r.Springs, 'Rear Spring')).toBeGreaterThanOrEqual(50)
      expect(num(r.Springs, 'Rear Spring')).toBeLessThanOrEqual(2000)
      // Ride height in inches: 15.0 cm slider max / 2.54 = 5.9 in.
      expect(num(r.Springs, 'Front Ride Height')).toBeGreaterThan(1)
      expect(num(r.Springs, 'Front Ride Height')).toBeLessThan(10)
      for (const key of ['Front Rebound', 'Rear Rebound', 'Front Bump', 'Rear Bump']) {
        expect(num(r.Damping, key)).toBeGreaterThanOrEqual(1)
        expect(num(r.Damping, key)).toBeLessThanOrEqual(20)
      }
      for (const key of ['Front ARB', 'Rear ARB']) {
        expect(num(r['Antiroll Bars'], key)).toBeGreaterThanOrEqual(1)
        expect(num(r['Antiroll Bars'], key)).toBeLessThanOrEqual(65)
      }
      for (const key of ['Front Camber', 'Rear Camber', 'Front Toe', 'Rear Toe']) {
        expect(num(r.Alignment, key)).toBeGreaterThanOrEqual(-5)
        expect(num(r.Alignment, key)).toBeLessThanOrEqual(5)
      }
      for (const key of ['Front Pressure', 'Rear Pressure']) {
        expect(num(r.Tires, key)).toBeGreaterThanOrEqual(15)
        expect(num(r.Tires, key)).toBeLessThanOrEqual(50)
      }
      expect(num(r.Brake, 'Brake Balance')).toBeGreaterThanOrEqual(40)
      expect(num(r.Brake, 'Brake Balance')).toBeLessThanOrEqual(65)
      for (const v of gearingOf(r)) {
        expect(parseFloat(v.value)).toBeGreaterThan(0)
        expect(parseFloat(v.value)).toBeLessThanOrEqual(6)
      }
    })

    it('matches the fully metric tune, since the speed unit is not a physical input', () => {
      // Speed only drives the gearing target, and both runs declare km/h, so the
      // weight-unit branching must not leak into any other branch.
      expectSamePhysicalTune(calcTune(mixedState), calcTune(metricState), 'mixed lbs+kmh vs kg+kmh')
    })
  })
})