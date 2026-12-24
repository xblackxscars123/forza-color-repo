import { CoTuner } from '@/lib/telemetry/coTuner'

function makeFrame(overrides: Partial<any> = {}) {
  return {
    tireTempFrontLeft: 85,
    tireTempFrontRight: 87,
    tireTempRearLeft: 84,
    tireTempRearRight: 86,
    tireSlipAngleFrontLeft: 0.05,
    tireSlipAngleFrontRight: 0.05,
    tireSlipAngleRearLeft: 0.05,
    tireSlipAngleRearRight: 0.05,
    accelerationX: 0,
    accelerationZ: 1,
    ...overrides,
  } as any
}

describe('CoTuner', () => {
  it('starts with no suggestions', () => {
    const t = new CoTuner()
    expect(t.getSuggestions()).toEqual([])
  })

  it('detects cold front tires', () => {
    const t = new CoTuner()
    t.addFrame(makeFrame({ tireTempFrontLeft: 60, tireTempFrontRight: 62 }))
    const suggestions = t.getSuggestions()
    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions[0].category).toBe('tires')
    expect(suggestions[0].issue).toBe('Tire temperature issues')
  })

  it('detects hot front tires', () => {
    const t = new CoTuner()
    t.addFrame(makeFrame({ tireTempFrontLeft: 110, tireTempFrontRight: 112 }))
    const suggestions = t.getSuggestions()
    expect(suggestions.some(s => s.category === 'tires')).toBe(true)
  })

  it('detects front tire pressure imbalance', () => {
    const t = new CoTuner()
    t.addFrame(makeFrame({ tireTempFrontLeft: 85, tireTempFrontRight: 100 }))
    const suggestions = t.getSuggestions()
    expect(suggestions.some(s => s.category === 'tires')).toBe(true)
  })

  it('detects understeer from front slip', () => {
    const t = new CoTuner()
    for (let i = 0; i < 20; i++) {
      t.addFrame(makeFrame({ tireSlipAngleFrontLeft: 0.2, tireSlipAngleFrontRight: 0.2, accelerationZ: 1 }))
    }
    const suggestions = t.getSuggestions()
    expect(suggestions.some(s => s.issue === 'Understeer')).toBe(true)
  })

  it('detects oversteer from rear slip', () => {
    const t = new CoTuner()
    for (let i = 0; i < 20; i++) {
      t.addFrame(makeFrame({ tireSlipAngleRearLeft: 0.2, tireSlipAngleRearRight: 0.2, accelerationZ: 1 }))
    }
    const suggestions = t.getSuggestions()
    expect(suggestions.some(s => s.issue === 'Oversteer')).toBe(true)
  })

  it('clears history', () => {
    const t = new CoTuner()
    t.addFrame(makeFrame({ tireTempFrontLeft: 60, tireTempFrontRight: 62 }))
    expect(t.getSuggestions().length).toBeGreaterThan(0)
    t.clear()
    expect(t.getSuggestions()).toEqual([])
  })

  it('returns empty suggestions with no history', () => {
    const t = new CoTuner()
    expect(t.analyzeTires().suggestion).toBeNull()
    expect(t.analyzeBalance().suggestion).toBeNull()
  })

  it('tire suggestions map to compound applyKey', () => {
    const t = new CoTuner()
    t.addFrame(makeFrame({ tireTempFrontLeft: 60, tireTempFrontRight: 62 }))
    const tireSug = t.getSuggestions().find(s => s.category === 'tires')
    expect(tireSug).toBeDefined()
    expect(tireSug!.applyKey).toBe('compound')
    expect(tireSug!.applyDelta).toBe(0)
  })

  it('understeer suggestion maps to feelBalance decrease and feelAggression increase', () => {
    const t = new CoTuner()
    for (let i = 0; i < 20; i++) {
      t.addFrame(makeFrame({ tireSlipAngleFrontLeft: 0.2, tireSlipAngleFrontRight: 0.2, accelerationZ: 1 }))
    }
    const suggestions = t.getSuggestions()
    const balSug = suggestions.find(s => s.applyKey === 'feelBalance')
    expect(balSug).toBeDefined()
    expect(balSug!.applyDelta).toBe(-15)

    const aggSug = suggestions.find(s => s.applyKey === 'feelAggression')
    expect(aggSug).toBeDefined()
    expect(aggSug!.applyDelta).toBe(10)
  })

  it('oversteer suggestion maps to feelBalance increase and feelAggression decrease', () => {
    const t = new CoTuner()
    for (let i = 0; i < 20; i++) {
      t.addFrame(makeFrame({ tireSlipAngleRearLeft: 0.2, tireSlipAngleRearRight: 0.2, accelerationZ: 1 }))
    }
    const suggestions = t.getSuggestions()
    const balSug = suggestions.find(s => s.applyKey === 'feelBalance')
    expect(balSug).toBeDefined()
    expect(balSug!.applyDelta).toBe(15)

    const aggSug = suggestions.find(s => s.applyKey === 'feelAggression')
    expect(aggSug).toBeDefined()
    expect(aggSug!.applyDelta).toBe(-10)
  })
})
