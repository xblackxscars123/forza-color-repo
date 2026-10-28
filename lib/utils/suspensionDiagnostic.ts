export interface SuspensionDiagnosticInput {
  frontSpringNm: number
  rearSpringNm: number
  frontCornerMassKg: number
  rearCornerMassKg: number
  frontArb: number
  rearArb: number
  frontRebound: number
  frontBump: number
  rearRebound: number
  rearBump: number
}

export interface SuspensionDiagnosticResult {
  frontHz: number
  rearHz: number
  balance: string
  balanceScore: number
  statuses: string[]
}

export function analyzeSuspension(input: SuspensionDiagnosticInput): SuspensionDiagnosticResult {
  const frontHz = Math.sqrt(input.frontSpringNm / (input.frontCornerMassKg || 1)) / (2 * Math.PI)
  const rearHz = Math.sqrt(input.rearSpringNm / (input.rearCornerMassKg || 1)) / (2 * Math.PI)
  const arbRatio = (input.frontArb + 1) / (input.rearArb + 1)
  const balanceScore = Math.max(-1, Math.min(1, (rearHz - frontHz) * 0.5 + (arbRatio - 1) * 0.3))
  const balance =
    balanceScore < -0.2 ? 'Understeer' : balanceScore > 0.2 ? 'Oversteer' : 'Neutral'
  const statuses: string[] = []
  if (frontHz < 1.5) statuses.push('Soft front')
  if (rearHz < 1.5) statuses.push('Soft rear')
  if (Math.abs(frontHz - rearHz) > 0.5) statuses.push('Imbalanced springs')
  if (input.frontRebound > input.rearRebound + 2) statuses.push('Front rebound high')
  if (input.rearRebound > input.frontRebound + 2) statuses.push('Rear rebound high')
  if (statuses.length === 0) statuses.push('OK')
  return { frontHz, rearHz, balance, balanceScore, statuses }
}