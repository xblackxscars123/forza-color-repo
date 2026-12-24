import { optimizeGearing } from '@/lib/telemetry/gearOptimizer'

function frame(overrides: Partial<any> = {}) {
  return {
    gear: 1,
    speed: 60,
    currentEngineRpm: 4000,
    accelerator: 0.8,
    brake: 0,
    ...overrides,
  } as any
}

const baseInput = {
  tireWidth: 275,
  tireAspectRatio: 35,
  rimDiameter: 19,
  redlineRpm: 7500,
  peakTorqueRpm: 5200,
  targetTopSpeedKmh: 260,
  currentGearRatios: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
  currentFinalDrive: 3.8,
  minFramesPerGear: 3,
}

describe('gearOptimizer', () => {
  it('returns current values with insufficient data', () => {
    const res = optimizeGearing({
      ...baseInput,
      frames: [frame({ gear: 1 })], // only 1 frame, below minFramesPerGear
    })
    expect(res.suggestedFinalDrive).toBe(baseInput.currentFinalDrive)
    expect(res.suggestedRatios).toEqual(baseInput.currentGearRatios)
    expect(res.confidence).toBe(0)
    expect(res.notes.length).toBeGreaterThan(0)
  })

  it('suggests final drive so top gear hits redline at target top speed', () => {
    const frames: any[] = []
    for (let g = 1; g <= 6; g++) {
      for (let i = 0; i < 5; i++) {
        frames.push(frame({ gear: g, speed: 60 + g * 20, currentEngineRpm: 5200, accelerator: 0.8 }))
      }
    }
    const res = optimizeGearing({ ...baseInput, frames })
    const circ = (19 * 0.0254 + 2 * (275 * 0.35) / 1000) * Math.PI
    const expectedFd = (7500 * circ * 60) / (0.9 * 260 * 1000)
    expect(res.suggestedFinalDrive).toBeCloseTo(expectedFd, 1)
    expect(res.confidence).toBeGreaterThan(0)
  })

  it('shortens a gear when observed RPM is below target (raise RPM)', () => {
    const frames: any[] = []
    // gear 2: ratio 2.5, FD 3.8, circ ~2.12m => at 60 km/h rpm ~4479 < 5200 target
    // under-revving => shorter gear (higher ratio) to reach 5200 at 60 km/h
    for (let i = 0; i < 5; i++) {
      frames.push(frame({ gear: 2, speed: 60, currentEngineRpm: 4479, accelerator: 0.8 }))
    }
    const res = optimizeGearing({ ...baseInput, frames })
    const g2 = res.perGear.find(p => p.gear === 2)!
    expect(g2.suggestedRatio).toBeGreaterThan(g2.currentRatio)
    expect(g2.reason).toContain('Shorten')
  })

  it('lengthens a gear when observed RPM is above target (lower RPM)', () => {
    const frames: any[] = []
    // at 80 km/h rpm ~5972 > 5200 target => over-revving => longer gear (lower ratio)
    for (let i = 0; i < 5; i++) {
      frames.push(frame({ gear: 2, speed: 80, currentEngineRpm: 5972, accelerator: 0.8 }))
    }
    const res = optimizeGearing({ ...baseInput, frames })
    const g2 = res.perGear.find(p => p.gear === 2)!
    expect(g2.suggestedRatio).toBeLessThan(g2.currentRatio)
    expect(g2.reason).toContain('Lengthen')
  })

  it('clamps ratios to FH6 limits', () => {
    const frames: any[] = []
    for (let g = 1; g <= 6; g++) {
      for (let i = 0; i < 5; i++) {
        frames.push(frame({ gear: g, speed: 200, currentEngineRpm: 1000, accelerator: 0.8 }))
      }
    }
    const res = optimizeGearing({ ...baseInput, frames })
    res.suggestedRatios.forEach(r => {
      expect(r).toBeGreaterThanOrEqual(0.4)
      expect(r).toBeLessThanOrEqual(6.0)
    })
  })

  it('maintains monotonic ratio progression', () => {
    const frames: any[] = []
    for (let g = 1; g <= 6; g++) {
      for (let i = 0; i < 5; i++) {
        frames.push(frame({ gear: g, speed: 50 + g * 25, currentEngineRpm: 5200, accelerator: 0.8 }))
      }
    }
    const res = optimizeGearing({ ...baseInput, frames })
    for (let i = 1; i < res.suggestedRatios.length; i++) {
      expect(res.suggestedRatios[i]).toBeLessThan(res.suggestedRatios[i - 1])
    }
  })

  it('clamps final drive to FH6 limits', () => {
    const frames: any[] = []
    for (let g = 1; g <= 6; g++) {
      for (let i = 0; i < 5; i++) {
        frames.push(frame({ gear: g, speed: 10, currentEngineRpm: 7500, accelerator: 0.8 }))
      }
    }
    const res = optimizeGearing({ ...baseInput, frames })
    expect(res.suggestedFinalDrive).toBeLessThanOrEqual(6.0)
    expect(res.suggestedFinalDrive).toBeGreaterThanOrEqual(1.0)
  })
})
