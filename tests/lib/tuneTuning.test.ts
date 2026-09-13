/**
 * Tests for tune validity:
 * 1. tuneLimits helper behavior (clampValue / clampTuneRecord).
 * 2. The exported tune engine (getTuneTypeRecommendations) emits only values
 *    within documented FH6 in-game slider ranges — for every tune type.
 */
import { getTuneTypeRecommendations, mapTuneType } from '@/lib/utils/tune-engine'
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

const TUNE_TYPES = ['Race', 'Drift', 'Rally', 'Drag', 'Touge', 'Wangan', 'General', 'Rain']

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

describe('tune engine validity', () => {
  it.each(TUNE_TYPES.map((t) => [t]))(
    'every tune is within the in-game slider range — %s',
    (tuneType) => {
      const tune = getTuneTypeRecommendations(tuneType)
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
        throw new Error(`${tuneType}: ${violations.join(', ')}`)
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

describe('mapTuneType resolves FH5-style names', () => {
  it('maps known tune types', () => {
    expect(mapTuneType('Drift')).toBe('Drift')
    expect(mapTuneType('Rally')).toBe('Rally')
    expect(mapTuneType('Drag Racing')).toBe('Drag')
    expect(mapTuneType('Track')).toBe('Race')
    expect(mapTuneType('Grip/Race')).toBe('Race')
    expect(mapTuneType('Off-road')).toBe('Rally')
    expect(mapTuneType('Cross-country')).toBe('Rally')
    expect(mapTuneType('Snow / Ice')).toBe('Rain')
    expect(mapTuneType('Buggy / Truck')).toBe('Rally')
    expect(mapTuneType('General')).toBe('Race')
    expect(mapTuneType('')).toBe('General')
  })
})