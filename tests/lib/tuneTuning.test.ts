/**
 * Tests for tune validity:
 * 1. tuneLimits helper behavior (clampValue / clampTuneRecord).
 * 2. The exported TuningCalculator (used by car/[slug] and the AI fallback)
 *    emits only values within documented FH5 in-game slider ranges — for every
 *    car profile × tune type × drivetrain combination.
 */
import { TuningCalculator } from '@/lib/utils/tuning-calculator'
import {
  TUNE_LIMITS,
  clampValue,
  clampTuneRecord,
} from '@/lib/utils/tuneLimits'

type Range = readonly [number, number]

const RANGE_KEYS: Record<string, Range> = {
  'tire-pressure': TUNE_LIMITS.tirePressure,
  camber: TUNE_LIMITS.camber,
  toe: TUNE_LIMITS.toe,
  caster: TUNE_LIMITS.caster,
  'spring-rate': TUNE_LIMITS.springsLbIn,
  'ride-height': TUNE_LIMITS.rideHeightCm,
  'anti-roll-bar': TUNE_LIMITS.arb,
  damping: TUNE_LIMITS.damping,
  differential: TUNE_LIMITS.differential,
  'final-drive': TUNE_LIMITS.finalDrive,
  '^gear-': TUNE_LIMITS.gearRatio,
  aero: TUNE_LIMITS.aero,
  'brake-balance': TUNE_LIMITS.brakeBalance,
  'brake-pressure': TUNE_LIMITS.brakePressure,
}

function limitKeyFor(slot: string): Range | undefined {
  for (const key of Object.keys(RANGE_KEYS)) {
    if (new RegExp(key, 'i').test(slot)) return RANGE_KEYS[key]
  }
  return undefined
}

// Representative FH5 car profiles (weight kg, drivetrain, PI value).
const CARS: Array<{ name: string; car: Record<string, unknown> }> = [
  { name: 'Light RWD sports (Miata)', car: { type: 'Sports Car', drivetrain: 'RWD', weight: 1100, frontWeight: 0.52, piValue: 650 } },
  { name: 'Heavy AWD rally (WRX)', car: { type: 'Rally Car', drivetrain: 'AWD', weight: 1500, frontWeight: 0.52, piValue: 552 } },
  { name: 'Hypercar X (Veyron)', car: { type: 'Hypercar', drivetrain: 'AWD', weight: 1888, frontWeight: 0.44, piValue: 998 } },
  { name: 'FWD hot hatch (Civic)', car: { type: 'Coupe', drivetrain: 'FWD', weight: 1300, frontWeight: 0.6, piValue: 620 } },
  { name: 'Off-road truck', car: { type: 'Truck', drivetrain: 'AWD', weight: 2200, frontWeight: 0.55, piValue: 700 } },
]

const TUNE_TYPES = [
  'Track', 'Drift', 'Rally', 'Drag Racing', 'Off-road', 'Cross-country', 'Snow / Ice', 'Buggy / Truck',
]

describe('tuneLimits helpers', () => {
  it('clamps values into their documented ranges', () => {
    expect(clampValue(5, [15, 50])).toBe(15)
    expect(clampValue(999, [15, 50])).toBe(50)
    expect(clampValue(28, [15, 50])).toBe(28)
    expect(clampValue(-9, TUNE_LIMITS.camber)).toBe(-5)
    expect(clampValue(130, TUNE_LIMITS.brakePressure)).toBe(130)
    // NaN-safe
    expect(clampValue(Number.NaN, [15, 50])).toBe(15)
  })

  it('maps slot labels to the correct slider range', () => {
    const dirt = clampTuneRecord({
      'tire-pressure-rear': 14,        // below min → 15
      'spring-rate-front': 700,        // above max → 2000
      'ride-height-rear': 22,          // above max → 15
      'differential-rear-accel': 100,  // ok
      'brake-balance': 45,             // ok
      'brake-pressure': 130,           // within 0-200 FH6 range
      'anti-roll-bar-front': 30,       // ok
      'final-drive': 7,                // above max → 6
      caster: 9,                       // above max → 7
      'gear-1': 0.2,                   // below min → 0.4
    })
    expect(dirt['tire-pressure-rear']).toBe(15)
    expect(dirt['spring-rate-front']).toBe(700)
    expect(dirt['ride-height-rear']).toBe(15)
    expect(dirt['differential-rear-accel']).toBe(100)
    expect(dirt['brake-balance']).toBe(45)
    expect(dirt['brake-pressure']).toBe(130)
    expect(dirt['anti-roll-bar-front']).toBe(30)
    expect(dirt['final-drive']).toBe(6)
    expect(dirt.caster).toBe(7)
    expect(dirt['gear-1']).toBe(0.4)
  })

  it('leaves non-numeric values untouched', () => {
    const out = clampTuneRecord({ 'tire-pressure-front': '28 psi' } as unknown as Record<string, number>)
    expect(out['tire-pressure-front']).toBe('28 psi')
  })
})

describe('TuningCalculator (FH5) validity', () => {
  it.each(CARS.map((c) => [c.name]))(
    'every tune is within the in-game slider range — %s',
    (name) => {
      const profile = CARS.find((c) => c.name === name)!
      for (const tuneType of TUNE_TYPES) {
        const calculator = new TuningCalculator(profile.car as never, {
          gameVersion: 'FH5',
          weight: profile.car.weight as number,
          frontWeight: profile.car.frontWeight as number,
          body: 'car', // required by the calculators
        })
        const tune = calculator.getTuneTypeRecommendations(tuneType) as Record<string, number>

        const violations: string[] = []
        for (const slot of Object.keys(tune)) {
          const value = tune[slot]
          if (typeof value !== 'number') continue
          const range = limitKeyFor(slot)
          if (!range) continue
          const clamped = clampValue(value, range)
          // Numeric tolerance for floating point
          if (Math.abs(clamped - value) > 1e-6) {
            violations.push(`${slot}=${value} (outside ${range.join('..')})`)
          }
        }
        if (violations.length > 0) {
          throw new Error(`${name} / ${tuneType}: ${violations.join(', ')}`)
        }
      }
    },
  )
})

describe('TUNING_LIMITS are internally consistent', () => {
  it('every range has min < max', () => {
    for (const [key, range] of Object.entries(RANGE_KEYS)) {
      if (!(range[0] < range[1])) {
        throw new Error(`range ${key} is invalid: ${range[0]}..${range[1]}`)
      }
    }
  })
})

describe('Tire compound awareness', () => {
  const car = { type: 'Sports Car', drivetrain: 'RWD', weight: 1500, frontWeight: 0.52, piValue: 700 }

  it.each(['FH5', 'FH6'] as const)('compound shifts pressure for %s', (game) => {
    const compounds = ['Sport', 'Street', 'Semi-Slick', 'Race Slick', 'Rally', 'Snow', 'Drag']
    const pressures = compounds.map(c => {
      const calc = new TuningCalculator(car, { gameVersion: game, weight: 1500, frontWeight: 0.52, compound: c, body: 'car' })
      return calc.calculateBaseTune()['tire-pressure-front']
    })
    const sportPressure = pressures[0]
    const rallyPressure = pressures[4]
    const snowPressure = pressures[5]
    expect(rallyPressure).toBeLessThan(sportPressure)
    expect(snowPressure).toBeLessThan(sportPressure)
  })
})