'use client'
import React, { useState, useMemo } from 'react'
import { analyzeSuspension } from '../../../lib/utils/suspensionDiagnostic'

export default function SuspensionDiagnosticPanel() {
  const [frontSpring, setFrontSpring] = useState(400)
  const [rearSpring, setRearSpring] = useState(360)
  const [frontArb, setFrontArb] = useState(10)
  const [rearArb, setRearArb] = useState(8)
  const [frontRebound, setFrontRebound] = useState(8)
  const [frontBump, setFrontBump] = useState(5)
  const [rearRebound, setRearRebound] = useState(7)
  const [rearBump, setRearBump] = useState(4)
  const [mass, setMass] = useState(750)

  const result = useMemo(() => analyzeSuspension({
    frontSpringNm: frontSpring,
    rearSpringNm: rearSpring,
    frontCornerMassKg: mass,
    rearCornerMassKg: mass,
    frontArb,
    rearArb,
    frontRebound,
    frontBump,
    rearRebound,
    rearBump,
  }), [frontSpring, rearSpring, frontArb, rearArb, frontRebound, frontBump, rearRebound, rearBump, mass])

  const markerPct = (result.balanceScore + 1) / 2 * 100

  return (
    <div style={{ padding: 12, background: 'rgba(26,31,38,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }}>
      <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#8899aa', marginBottom: 8 }}>SUSPENSION DIAGNOSTIC</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
        <label>Front Spring (N/m)<input type="number" value={frontSpring} onChange={e=>setFrontSpring(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Rear Spring (N/m)<input type="number" value={rearSpring} onChange={e=>setRearSpring(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Front ARB<input type="number" value={frontArb} onChange={e=>setFrontArb(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Rear ARB<input type="number" value={rearArb} onChange={e=>setRearArb(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Front Rebound<input type="number" value={frontRebound} onChange={e=>setFrontRebound(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Front Bump<input type="number" value={frontBump} onChange={e=>setFrontBump(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Rear Rebound<input type="number" value={rearRebound} onChange={e=>setRearRebound(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Rear Bump<input type="number" value={rearBump} onChange={e=>setRearBump(+e.target.value)} style={{ width:'100%' }} /></label>
        <label>Corner Mass (kg)<input type="number" value={mass} onChange={e=>setMass(+e.target.value)} style={{ width:'100%' }} /></label>
      </div>
      <div style={{ marginBottom: 8 }}>
        Front Hz: {result.frontHz.toFixed(2)} | Rear Hz: {result.rearHz.toFixed(2)} | Balance: {result.balance}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {result.statuses.map((s: string) => <span key={s} style={{ padding:'2px 6px', background:'#333', borderRadius:4, fontSize:11 }}>{s}</span>)}
      </div>
      <div style={{ position:'relative', height: 12, background:'linear-gradient(to right,#ef4444,#888,#22c55e)', borderRadius:6 }}>
        <div style={{ position:'absolute', left: `${markerPct}%`, top:-2, width:4, height:16, background:'#fff', transform:'translateX(-50%)' }} />
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'#889', marginTop:2 }}>
        <span>Understeer</span><span>Neutral</span><span>Oversteer</span>
      </div>
    </div>
  )
}
