import { calcTune } from '../tune-engine'
import {
  PSI_TO_BAR,
  BAR_TO_PSI,
  BAR_TO_BOOST_PSI,
  BOOST_PSI_TO_BAR,
  PRESSURE_DECIMALS,
  psiToBar,
  barToPsi,
  barToBoostPsi,
  boostPsiToBar,
  convertPressure,
  formatTirePressure,
  formatTirePressureWithUnit,
  formatBoostPsi,
} from '../pressureUnits'

/** Physically exact bar -> psi factor, used only as an independent oracle. */
const EXACT_BAR_TO_PSI = 14.503773773

/** Half of the last displayed bar digit, i.e. the largest legitimate rounding error. */
const BAR_ROUNDING_SLACK = 0.005

/**
 * The most a 2-decimal bar rendering can move the true psi value: half a bar
 * digit expressed in psi. Anything outside this is a real inconsistency, not
 * display rounding.
 */
const PSI_FROM_BAR_ROUNDING_SLACK = BAR_ROUNDING_SLACK * EXACT_BAR_TO_PSI

function expectClose(actual: number, expected: number, decimals: number, label: string) {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) >= Math.pow(10, -decimals) / 2) {
    throw new Error(`${label}: expected ${expected} (+/- 1e-${decimals}), got ${actual}`)
  }
}

/** Pull the numeric reading and unit out of a Tires page pressure value like "1.83 bar". */
function readPressure(value: string): { n: number; unit: string } {
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*(psi|bar)$/i)
  if (!match) throw new Error(`unparseable pressure value: ${JSON.stringify(value)}`)
  return { n: Number.parseFloat(match[1]), unit: match[2].toLowerCase() }
}

function pressuresFor(state: Record<string, unknown>) {
  const result = calcTune(state) as any
  const front = result.Tires.values.find((v: any) => v.key === 'Front Pressure')
  const rear = result.Tires.values.find((v: any) => v.key === 'Rear Pressure')
  if (!front || !rear) throw new Error('Tires page missing Front/Rear Pressure')
  return { front: readPressure(front.value), rear: readPressure(rear.value) }
}

const baseState: Record<string, unknown> = {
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

function withPressure(overrides: Record<string, unknown>, unit: 'psi' | 'bar') {
  return {
    ...baseState,
    ...overrides,
    units: { ...(baseState.units as object), pressure: unit },
  }
}

describe('pressureUnits - tire pressure', () => {
  describe('A. The canonical factor', () => {
    it('uses 1 psi = 0.0689476 bar', () => {
      expect(PSI_TO_BAR).toBe(0.0689476)
      expect(psiToBar(1)).toBe(0.0689476)
      expect(psiToBar(26.5)).toBe(1.8271114)
    })

    it('inverts to 1 bar = 14.5038 psi within its published precision', () => {
      // The exact factor is 14.503773773; the repo factor is 3.9e-7 relative off,
      // which is three orders of magnitude below the 1-decimal psi display.
      expect(BAR_TO_PSI).toBeCloseTo(EXACT_BAR_TO_PSI, 4)
      expect(barToPsi(1)).toBeCloseTo(EXACT_BAR_TO_PSI, 4)
      expect(barToPsi(1)).toBeCloseTo(14.5037681, 6)
      expect(barToPsi(2)).toBeCloseTo(29.0075362, 6)
    })

    it('is direction-correct: the two constants are not interchangeable', () => {
      // A swapped constant is a ~210x error, so this catches a mislabelled export.
      expect(psiToBar(26.5)).toBeLessThan(barToPsi(26.5))
      expect(barToPsi(1.83)).toBeGreaterThan(20)
      expect(psiToBar(26.5)).toBeLessThan(3)
    })

    it('exposes a boost factor that is numerically the tire factor but separately named', () => {
      expect(BAR_TO_BOOST_PSI).toBe(BAR_TO_PSI)
      expect(BOOST_PSI_TO_BAR).toBe(PSI_TO_BAR)
      expect(BAR_TO_BOOST_PSI).toBeCloseTo(EXACT_BAR_TO_PSI, 4)
    })
  })

  describe('B. Round-tripping', () => {
    const SAMPLES = [0.1, 0.5, 0.8, 1.83, 19.5, 22.5, 25.5, 26.5, 28.5, 29, 31, 100]

    it('round-trips exactly at full precision, both directions', () => {
      for (const psi of SAMPLES) {
        expect(barToPsi(psiToBar(psi))).toBeCloseTo(psi, 10)
        expect(psiToBar(barToPsi(psi))).toBeCloseTo(psi, 10)
      }
    })

    it('round-trips boost readings at full precision, including negative vacuum', () => {
      for (const bar of [-1.5, -0.2, 0, 0.4, 1.0, 2.0]) {
        expect(boostPsiToBar(barToBoostPsi(bar))).toBeCloseTo(bar, 12)
      }
    })

    it('round-trips within half a bar digit once the value is rendered at 2 decimals', () => {
      // psi -> bar (2dp display) -> psi can only be as good as the bar digit.
      // This is the guarantee the hand-paired table could not make: 0.5 psi used
      // to be published as 0.05 bar, which is 45% wrong and cannot round-trip.
      for (const psi of [0.5, 0.8, 1.5, 22.5, 26.5, 31]) {
        const shown = Number(psiToBar(psi).toFixed(2))
        expect(Math.abs(barToPsi(shown) - psi)).toBeLessThanOrEqual(PSI_FROM_BAR_ROUNDING_SLACK)
      }
    })
  })

  describe('C. Small-value precision, where the old table was worst', () => {
    it('converts the 0.5 psi Drag front increment to 0.03 bar, not the old 0.05', () => {
      // The B4 defect: 0.5 psi was hand-paired with 0.05 bar (45% high). The
      // correct rounding of 0.5 * 0.0689476 = 0.0344738 is 0.03.
      expect(psiToBar(0.5)).toBeCloseTo(0.0344738, 7)
      expect(Number(psiToBar(0.5).toFixed(2))).toBe(0.03)
      expect(Math.abs(0.05 - psiToBar(0.5)) / psiToBar(0.5)).toBeGreaterThan(0.4)
    })

    it('keeps sub-1 psi increments proportional, not flat', () => {
      expect(psiToBar(0.05)).toBeCloseTo(0.00344738, 9)
      expect(psiToBar(0.2)).toBeCloseTo(0.01378952, 8)
      expect(psiToBar(0.8)).toBeCloseTo(0.05515808, 8)
      // every increment is exactly proportional: doubling psi doubles bar
      for (const v of [0.1, 0.5, 0.8, 1.5, 26.5]) {
        expect(psiToBar(v * 2)).toBeCloseTo(psiToBar(v) * 2, 12)
      }
    })
  })

  describe('D. Zero, negative and non-finite input', () => {
    it('maps zero to zero, without inventing a negative zero', () => {
      expect(psiToBar(0)).toBe(0)
      expect(barToPsi(0)).toBe(0)
      expect(barToBoostPsi(0)).toBe(0)
      expect(Object.is(barToBoostPsi(0), -0)).toBe(false)
      expect(formatBoostPsi(0)).toBe('0.0')
      expect(formatTirePressure(0, 'psi')).toBe('0.0')
    })

    it('permits negative boost, which is real engine vacuum, and preserves the sign', () => {
      expect(barToBoostPsi(-0.2)).toBeCloseTo(-2.9007536, 7)
      expect(barToBoostPsi(-0.2)).toBeLessThan(0)
      expect(boostPsiToBar(-2.9007536)).toBeCloseTo(-0.2, 7)
      expect(formatBoostPsi(-0.2)).toBe('-2.9')
      expect(formatBoostPsi(-1)).toBe('-14.5')
    })

    it('does not clamp negative tire pressure, but documents it as out of domain', () => {
      // Tire pressure is never negative in a real tune; the converter stays
      // linear rather than silently clamping, so a bad caller is visible.
      expect(psiToBar(-1)).toBeCloseTo(-0.0689476, 9)
      expect(convertPressure(-1, 'psi', 'bar')).toBeCloseTo(-0.0689476, 9)
    })

    it('propagates non-finite input instead of throwing', () => {
      expect(psiToBar(NaN)).toBeNaN()
      expect(barToPsi(NaN)).toBeNaN()
      expect(barToBoostPsi(NaN)).toBeNaN()
      expect(boostPsiToBar(NaN)).toBeNaN()
      expect(barToPsi(Infinity)).toBe(Infinity)
      expect(psiToBar(Infinity)).toBe(Infinity)
      expect(psiToBar(-Infinity)).toBe(-Infinity)
    })

    it('renders a placeholder for non-finite display input', () => {
      expect(formatBoostPsi(NaN)).toBe('--')
      expect(formatBoostPsi(Infinity)).toBe('--')
      expect(formatTirePressure(NaN, 'bar')).toBe('--')
      expect(formatTirePressureWithUnit(NaN, 'psi')).toBe('--')
    })
  })

  describe('E. Display formatters', () => {
    it('formats a stored psi reading at the display unit precision', () => {
      expect(PRESSURE_DECIMALS).toEqual({ psi: 1, bar: 2 })
      expect(formatTirePressure(26.5, 'psi')).toBe('26.5')
      expect(formatTirePressure(26.5, 'bar')).toBe('1.83')
      expect(formatTirePressure(28.5, 'bar')).toBe('1.97')
      expect(formatTirePressure(31, 'bar')).toBe('2.14')
      expect(formatTirePressureWithUnit(26.5, 'bar')).toBe('1.83 bar')
      expect(formatTirePressureWithUnit(26.5, 'psi')).toBe('26.5 psi')
    })

    it('is the identity when the display unit matches the stored unit', () => {
      expect(convertPressure(26.5, 'psi', 'psi')).toBe(26.5)
      expect(convertPressure(1.83, 'bar', 'bar')).toBe(1.83)
      expect(formatTirePressure(26.5, 'psi')).toBe('26.5')
    })

    it('converts between the two units through the generic helper', () => {
      expect(convertPressure(26.5, 'psi', 'bar')).toBe(psiToBar(26.5))
      expect(convertPressure(1.83, 'bar', 'psi')).toBe(barToPsi(1.83))
    })

    it('renders boost psi at one decimal, matching the gauge faces', () => {
      expect(formatBoostPsi(1)).toBe('14.5')
      expect(formatBoostPsi(1.4)).toBe('20.3')
      expect(formatBoostPsi(2)).toBe('29.0')
      expect(formatBoostPsi(0.5)).toBe('7.3')
    })
  })
})

describe('pressureUnits - tune-engine tire pressure table is self-consistent', () => {
  const TUNE_IDS = ['Race', 'Drift', 'Drag', 'Rain', 'Rally', 'Touge', 'Wangan', 'General']
  const SURFACES = ['Road', 'Snow', 'Dirt', 'Mixed']
  const COMPOUNDS = ['Sport', 'Race Slick', 'Race Semi-Slick', 'Street', 'Stock', 'Rally', 'Snow', 'Drag']

  it('keeps psi as the designed source of truth at one decimal place', () => {
    for (const tuneId of TUNE_IDS) {
      for (const surface of SURFACES) {
        for (const compound of COMPOUNDS) {
          const state = withPressure({ tuneId, surface, compound }, 'psi')
          const { front, rear } = pressuresFor(state)
          expect(front.unit).toBe('psi')
          for (const reading of [front.n, rear.n]) {
            expect(Math.abs(reading * 10 - Math.round(reading * 10))).toBeLessThan(1e-9)
            expect(reading).toBeGreaterThan(0)
            expect(reading).toBeLessThan(50)
          }
        }
      }
    }
  })

  it('derives every bar value from its own psi value, to 2 decimals, on every row', () => {
    for (const tuneId of TUNE_IDS) {
      for (const surface of SURFACES) {
        for (const compound of COMPOUNDS) {
          const psiRun = pressuresFor(withPressure({ tuneId, surface, compound }, 'psi'))
          const barRun = pressuresFor(withPressure({ tuneId, surface, compound }, 'bar'))
          expect(barRun.front.unit).toBe('bar')

          // Same mode must give the same tune in both units, so the two runs
          // line up row for row.
          const rows: Array<[number, number]> = [
            [psiRun.front.n, barRun.front.n],
            [psiRun.rear.n, barRun.rear.n],
          ]
          for (const [psi, bar] of rows) {
            const exact = psiToBar(psi)
            // Strong form: the emitted bar is the correctly rounded conversion.
            expect(bar).toBe(Number(exact.toFixed(2)))
            // Weak form: no row contradicts its psi by more than half a bar digit.
            expect(Math.abs(bar - exact)).toBeLessThanOrEqual(BAR_ROUNDING_SLACK + 1e-9)
            // And it is nowhere near the old hand-paired drift, which reached 45%.
            expect(Math.abs(bar - exact) / exact).toBeLessThan(0.02)
          }
        }
      }
    }
  })

  it('corrects the specific B4 rows that were reported as inconsistent', () => {
    // label, overrides, old front bar, new front bar, old rear bar, new rear bar,
    // and whether the corrected bar differs from the hand-paired one.
    const cases: Array<{
      label: string
      state: Record<string, unknown>
      oldF: number
      newF: number
      oldR: number
      newR: number
    }> = [
      { label: 'base track', state: { tuneId: 'Race', compound: 'Sport' }, oldF: 1.85, newF: 1.83, oldR: 1.85, newR: 1.83 },
      { label: 'rally', state: { tuneId: 'Rally', compound: 'Sport' }, oldF: 1.95, newF: 1.97, oldR: 1.95, newR: 1.97 },
      { label: 'rain', state: { tuneId: 'Rain', compound: 'Sport' }, oldF: 1.75, newF: 1.76, oldR: 1.75, newR: 1.76 },
      { label: 'snow surface', state: { tuneId: 'Race', surface: 'Snow', compound: 'Sport' }, oldF: 1.75, newF: 1.76, oldR: 1.75, newR: 1.76 },
      { label: 'drift', state: { tuneId: 'Drift', compound: 'Sport' }, oldF: 2.15, newF: 2.14, oldR: 2.0, newR: 2.0 },
      { label: 'drag', state: { tuneId: 'Drag', compound: 'Sport' }, oldF: 2.0, newF: 2.0, oldR: 1.55, newR: 1.55 },
      { label: 'race slick', state: { tuneId: 'Race', compound: 'Race Slick' }, oldF: 1.95, newF: 1.93, oldR: 1.9, newR: 1.88 },
      { label: 'street compound', state: { tuneId: 'Race', compound: 'Street' }, oldF: 1.75, newF: 1.72, oldR: 1.75, newR: 1.72 },
      { label: 'snow compound', state: { tuneId: 'Race', compound: 'Snow' }, oldF: 1.65, newF: 1.62, oldR: 1.65, newR: 1.62 },
      {
        label: 'drag compound (the 0.5 psi step)',
        state: { tuneId: 'Drag', compound: 'Drag' },
        oldF: 2.05,
        newF: 2.03,
        oldR: 1.35,
        newR: 1.34,
      },
    ]

    for (const { label, state, oldF, newF, oldR, newR } of cases) {
      const psiRun = pressuresFor(withPressure(state, 'psi'))
      const barRun = pressuresFor(withPressure(state, 'bar'))
      expect(barRun.front.n).toBe(newF)
      expect(barRun.rear.n).toBe(newR)
      // The psi value is untouched and the bar value is its correct rounding.
      expectClose(barRun.front.n, Number(psiToBar(psiRun.front.n).toFixed(2)), 12, label + ' front bar')
      expectClose(barRun.rear.n, Number(psiToBar(psiRun.rear.n).toFixed(2)), 12, label + ' rear bar')
      // Most rows moved, which is the point of the fix; the ones that did not
      // were already correct to the last bar digit.
      if (newF === oldF) expect(barRun.front.n).toBe(oldF)
      else expect(barRun.front.n).not.toBe(oldF)
      if (newR === oldR) expect(barRun.rear.n).toBe(oldR)
      else expect(barRun.rear.n).not.toBe(oldR)
    }
  })

  it('leaves the psi column byte-identical to the pre-fix values', () => {
    // psi was the source of truth before the fix and must not have moved.
    const expected: Record<string, [number, number]> = {
      'Race/Sport': [26.5, 26.5],
      'Race/Race Slick': [28, 27.3],
      'Race/Street': [25, 25],
      'Race/Snow': [23.5, 23.5],
      'Rain/Sport': [25.5, 25.5],
      'Rain/Snow': [22.5, 22.5],
      'Rally/Sport': [28.5, 28.5],
      'Rally/Rally': [26.5, 26.5],
      'Drift/Sport': [31, 29],
      'Drift/Street': [29.5, 27.5],
      'Drag/Sport': [29, 22.5],
      'Drag/Drag': [29.5, 19.5],
    }
    for (const [key, [front, rear]] of Object.entries(expected)) {
      const [tuneId, compound] = key.split('/')
      const { front: f, rear: r } = pressuresFor(withPressure({ tuneId, compound }, 'psi'))
      expect(`${f.n} / ${r.n}`).toBe(`${front} / ${rear}`)
    }
  })
})
