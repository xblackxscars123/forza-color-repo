import { analyzeSuspension } from '@/lib/utils/suspensionDiagnostic'

describe('analyzeSuspension', () => {
  it('computes front and rear Hz from spring rate and corner mass', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 36000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 8,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 7,
      rearBump: 4,
    })

    const expectedFrontHz = Math.sqrt(40000 / 350) / (2 * Math.PI)
    const expectedRearHz = Math.sqrt(36000 / 350) / (2 * Math.PI)
    expect(result.frontHz).toBeCloseTo(expectedFrontHz, 5)
    expect(result.rearHz).toBeCloseTo(expectedRearHz, 5)
  })

  it('returns Neutral balance when front and rear Hz are similar', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 40000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.balance).toBe('Neutral')
  })

  it('returns Understeer when front Hz is significantly higher', () => {
    const result = analyzeSuspension({
      frontSpringNm: 100000,
      rearSpringNm: 10000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 5,
      rearArb: 25,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.balance).toBe('Understeer')
  })

  it('returns Oversteer when rear Hz is significantly higher', () => {
    const result = analyzeSuspension({
      frontSpringNm: 10000,
      rearSpringNm: 100000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 25,
      rearArb: 5,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.balance).toBe('Oversteer')
  })

  it('flags soft springs when Hz below 1.5', () => {
    const result = analyzeSuspension({
      frontSpringNm: 1000,
      rearSpringNm: 1000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.statuses).toContain('Soft front')
    expect(result.statuses).toContain('Soft rear')
  })

  it('flags imbalanced springs when Hz diff > 0.5', () => {
    const result = analyzeSuspension({
      frontSpringNm: 50000,
      rearSpringNm: 10000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.statuses).toContain('Imbalanced springs')
  })

  it('flags front rebound high when front > rear + 2', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 40000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 9,
      frontBump: 5,
      rearRebound: 6,
      rearBump: 4,
    })
    expect(result.statuses).toContain('Front rebound high')
  })

  it('flags rear rebound high when rear > front + 2', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 40000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 6,
      frontBump: 5,
      rearRebound: 9,
      rearBump: 4,
    })
    expect(result.statuses).toContain('Rear rebound high')
  })

  it('returns OK when no issues detected', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 40000,
      frontCornerMassKg: 350,
      rearCornerMassKg: 350,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.statuses).toContain('OK')
  })

  it('handles zero mass gracefully (defaults to 1)', () => {
    const result = analyzeSuspension({
      frontSpringNm: 40000,
      rearSpringNm: 40000,
      frontCornerMassKg: 0,
      rearCornerMassKg: 0,
      frontArb: 10,
      rearArb: 10,
      frontRebound: 8,
      frontBump: 5,
      rearRebound: 8,
      rearBump: 5,
    })
    expect(result.frontHz).toBeGreaterThanOrEqual(0)
    expect(result.rearHz).toBeGreaterThanOrEqual(0)
  })

  it('clamps balanceScore to [-1, 1]', () => {
    const result = analyzeSuspension({
      frontSpringNm: 1,
      rearSpringNm: 1000000,
      frontCornerMassKg: 1,
      rearCornerMassKg: 1,
      frontArb: 1,
      rearArb: 100,
      frontRebound: 1,
      frontBump: 1,
      rearRebound: 1,
      rearBump: 1,
    })
    expect(result.balanceScore).toBeGreaterThanOrEqual(-1)
    expect(result.balanceScore).toBeLessThanOrEqual(1)
  })
})
