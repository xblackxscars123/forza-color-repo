'use client'
import React, { useState, useMemo } from 'react'

interface TuneCheckInput {
  frontSpring: number
  rearSpring: number
  frontArb: number
  rearArb: number
  frontRebound: number
  frontBump: number
  rearRebound: number
  rearBump: number
  frontPressure: number
  rearPressure: number
  frontCamber: number
  rearCamber: number
  frontToe: number
  rearToe: number
  weight: number
  weightDist: number
}

interface TuneCheckResult {
  frontHz: number
  rearHz: number
  balance: string
  balanceScore: number
  dampingRatios: { front: number; rear: number }
  issues: string[]
  suggestions: string[]
}

export default function TuneCheckPanel() {
  const [input, setInput] = useState<TuneCheckInput>({
    frontSpring: 400,
    rearSpring: 360,
    frontArb: 10,
    rearArb: 8,
    frontRebound: 8,
    frontBump: 5,
    rearRebound: 7,
    rearBump: 4,
    frontPressure: 30,
    rearPressure: 28,
    frontCamber: -1.5,
    rearCamber: -1.2,
    frontToe: 0.1,
    rearToe: 0.1,
    weight: 1500,
    weightDist: 50,
  })

  const result = useMemo((): TuneCheckResult => {
    const frontHz = Math.sqrt(input.frontSpring / ((input.weight * (input.weightDist / 100) / 2) || 1)) / (2 * Math.PI)
    const rearHz = Math.sqrt(input.rearSpring / ((input.weight * (1 - input.weightDist / 100) / 2) || 1)) / (2 * Math.PI)

    const arbRatio = (input.frontArb + 1) / (input.rearArb + 1)
    const balanceScore = Math.max(-1, Math.min(1, (rearHz - frontHz) * 0.5 + (arbRatio - 1) * 0.3))
    const balance = balanceScore < -0.2 ? 'Understeer' : balanceScore > 0.2 ? 'Oversteer' : 'Neutral'

    const issues: string[] = []
    const suggestions: string[] = []

    if (frontHz < 1.5) {
      issues.push('Soft front springs')
      suggestions.push('Increase front spring rate for better response')
    }
    if (rearHz < 1.5) {
      issues.push('Soft rear springs')
      suggestions.push('Increase rear spring rate for better response')
    }
    if (Math.abs(frontHz - rearHz) > 0.5) {
      issues.push('Imbalanced spring frequencies')
      suggestions.push('Equalize front/rear spring rates for neutral handling')
    }
    if (input.frontRebound > input.rearRebound + 2) {
      issues.push('Front rebound too high relative to rear')
      suggestions.push('Reduce front rebound or increase rear rebound')
    }
    if (input.rearRebound > input.frontRebound + 2) {
      issues.push('Rear rebound too high relative to front')
      suggestions.push('Reduce rear rebound or increase front rebound')
    }
    if (input.frontBump > input.frontRebound * 0.8) {
      issues.push('Front bump too close to rebound')
      suggestions.push('Reduce front bump for better compliance')
    }
    if (input.rearBump > input.rearRebound * 0.8) {
      issues.push('Rear bump too close to rebound')
      suggestions.push('Reduce rear bump for better compliance')
    }
    if (Math.abs(input.frontPressure - input.rearPressure) > 4) {
      issues.push('Large front/rear pressure split')
      suggestions.push('Equalize tire pressures for consistent grip')
    }
    if (input.frontCamber < -2.5) {
      issues.push('Excessive front camber')
      suggestions.push('Reduce front camber for better braking/acceleration grip')
    }
    if (input.frontToe > 0.2) {
      issues.push('Front toe-in may cause straight-line instability')
      suggestions.push('Reduce front toe-in for better straight-line stability')
    }

    const dampingRatios = {
      front: input.frontRebound > 0 ? input.frontBump / input.frontRebound : 0,
      rear: input.rearRebound > 0 ? input.rearBump / input.rearRebound : 0,
    }

    return { frontHz, rearHz, balance, balanceScore, dampingRatios, issues, suggestions }
  }, [input])

  const markerPct = (result.balanceScore + 1) / 2 * 100

  const field = (label: string, value: number, onChange: (v: number) => void, step: number, min?: number, max?: number) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
      <label style={{ fontSize: 10, color: '#8899aa', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
      <input
        type="number"
        value={value}
        onChange={e => onChange(Math.max(min ?? 0, Math.min(max ?? 9999, parseFloat(e.target.value) || 0)))}
        step={step}
        min={min}
        max={max}
        style={{
          width: '100%',
          padding: '6px 8px',
          background: '#141820',
          border: '1px solid #2a2f36',
          borderRadius: 6,
          color: '#e8eaed',
          fontFamily: 'monospace',
          fontSize: 12,
        }}
      />
    </div>
  )

  return (
    <div style={{ padding: 12, background: 'rgba(26,31,38,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#8899aa', marginBottom: 4 }}>TUNE CHECK — Back-calculate from in-game sliders</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 10 }}>
        {field('Front Spring (N/m)', input.frontSpring, v => setInput({...input, frontSpring: v}), 10, 0, 2000)}
        {field('Rear Spring (N/m)', input.rearSpring, v => setInput({...input, rearSpring: v}), 10, 0, 2000)}
        {field('Front ARB', input.frontArb, v => setInput({...input, frontArb: v}), 1, 0, 65)}
        {field('Rear ARB', input.rearArb, v => setInput({...input, rearArb: v}), 1, 0, 65)}
        {field('Front Rebound', input.frontRebound, v => setInput({...input, frontRebound: v}), 1, 0, 10)}
        {field('Front Bump', input.frontBump, v => setInput({...input, frontBump: v}), 1, 0, 10)}
        {field('Rear Rebound', input.rearRebound, v => setInput({...input, rearRebound: v}), 1, 0, 10)}
        {field('Rear Bump', input.rearBump, v => setInput({...input, rearBump: v}), 1, 0, 10)}
        {field('Front Pressure', input.frontPressure, v => setInput({...input, frontPressure: v}), 0.5, 0, 60)}
        {field('Rear Pressure', input.rearPressure, v => setInput({...input, rearPressure: v}), 0.5, 0, 60)}
        {field('Weight (lbs)', input.weight, v => setInput({...input, weight: v}), 50, 500, 6000)}
        {field('Weight Dist %F', input.weightDist, v => setInput({...input, weightDist: v}), 1, 0, 100)}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
        <div style={{ flex: 1, padding: 8, background: '#141820', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#8899aa', marginBottom: 4 }}>Front Hz</div>
          <div style={{ fontSize: 16, fontFamily: 'monospace', fontWeight: 700, color: '#00ff85' }}>{result.frontHz.toFixed(2)} Hz</div>
        </div>
        <div style={{ flex: 1, padding: 8, background: '#141820', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#8899aa', marginBottom: 4 }}>Rear Hz</div>
          <div style={{ fontSize: 16, fontFamily: 'monospace', fontWeight: 700, color: '#00ff85' }}>{result.rearHz.toFixed(2)} Hz</div>
        </div>
        <div style={{ flex: 1, padding: 8, background: '#141820', borderRadius: 8 }}>
          <div style={{ fontSize: 10, color: '#8899aa', marginBottom: 4 }}>Balance</div>
          <div style={{ fontSize: 16, fontFamily: 'monospace', fontWeight: 700, color: result.balance === 'Neutral' ? '#22c55e' : result.balance === 'Understeer' ? '#f59e0b' : '#ef4444' }}>{result.balance}</div>
        </div>
      </div>

      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 10, color: '#8899aa', marginBottom: 4 }}>Damping Ratio (Bump/Rebound)</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ fontSize: 13, fontFamily: 'monospace' }}>Front: {result.dampingRatios.front.toFixed(2)}</div>
          <div style={{ fontSize: 13, fontFamily: 'monospace' }}>Rear: {result.dampingRatios.rear.toFixed(2)}</div>
          <div style={{ fontSize: 10, color: '#8899aa', marginLeft: 8 }}>(target ~0.5-0.75)</div>
        </div>
      </div>

      <div style={{ position: 'relative', height: 10, background: 'linear-gradient(to right,#ef4444,#888,#22c55e)', borderRadius: 5, marginBottom: 4 }}>
        <div style={{ position: 'absolute', left: `${markerPct}%`, top: -3, width: 6, height: 16, background: '#fff', transform: 'translateX(-50%)', borderRadius: 2 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#889', marginBottom: 8 }}>
        <span>Understeer</span><span>Neutral</span><span>Oversteer</span>
      </div>

      {result.issues.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {result.issues.map((issue, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 6, background: '#141820', borderRadius: 6, borderLeft: '3px solid #ef4444' }}>
              <span style={{ fontSize: 10, color: '#ef4444', fontWeight: 600 }}>⚠</span>
              <span style={{ fontSize: 11, color: '#e8eaed', fontFamily: 'monospace' }}>{issue}</span>
            </div>
          ))}
          {result.suggestions.length > 0 && (
            <div style={{ marginTop: 4, padding: 6, background: 'rgba(34,197,94,0.1)', borderRadius: 6, borderLeft: '3px solid #22c55e' }}>
              <span style={{ fontSize: 10, color: '#22c55e', fontWeight: 600, display: 'block', marginBottom: 2 }}>Suggestions:</span>
              {result.suggestions.map((s, i) => (
                <div key={i} style={{ fontSize: 11, color: '#e8eaed', fontFamily: 'monospace', marginLeft: 14 }}>• {s}</div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ padding: 8, background: 'rgba(34,197,94,0.1)', borderRadius: 6, borderLeft: '3px solid #22c55e' }}>
          <span style={{ fontSize: 11, color: '#22c55e', fontWeight: 600, fontFamily: 'monospace' }}>✓ Tune looks balanced — no major issues detected.</span>
        </div>
      )}
    </div>
  )
}
