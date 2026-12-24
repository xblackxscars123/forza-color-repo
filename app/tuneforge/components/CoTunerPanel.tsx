'use client'

import { useState, useMemo } from 'react'
import { useTelemetry } from '../hooks/useTelemetry'
import { optimizeGearing, type GearOptimizerInput } from '@/lib/telemetry/gearOptimizer'

const C = {
  bg: '#0a0d12',
  surface: '#141820',
  card: '#1a1f26',
  border: '#2a2f36',
  text: '#e8eaed',
  muted: '#9aa0a6',
  dim: '#6b7280',
  accent: '#00ff85',
  accentLo: 'rgba(0,255,133,0.15)',
  red: '#ff4757',
  yellow: '#ffa502',
  blue: '#1e90ff',
  fCond: "'Barlow Condensed', system-ui, sans-serif",
  fBody: "'Inter', system-ui, sans-serif",
  fMono: "'JetBrains Mono', monospace",
}

const S = {
  label: {
    fontFamily: C.fMono,
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: '0.15em',
    textTransform: 'uppercase' as const,
    color: C.dim,
    marginBottom: 6,
    display: 'block',
  },
  card: {
    background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.9) 100%)`,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    padding: 16,
  },
}

function parseTire(tireWR: string) {
  const [tw, ta, tr] = (tireWR || '275/35R19').split(/[\/R]/).map(Number)
  return { tw: tw || 275, ta: ta || 35, tr: tr || 19 }
}

interface CoTunerPanelProps {
  appState?: any
  onApplyGearing?: (fd: number, ratios: number[]) => void
  onApplySuggestion?: (_key: string, _delta: number) => void
}

export default function CoTunerPanel({ onApplySuggestion, appState, onApplyGearing }: CoTunerPanelProps = {}) {
  const [bridgeIp, setBridgeIp] = useState('localhost')
  const [bridgePort, setBridgePort] = useState(8080)
  const { connected, connecting, frame, frames, suggestions, error, connect, disconnect } = useTelemetry(bridgeIp, bridgePort)
  const [applied, setApplied] = useState<Set<string>>(new Set())
  const [gearOpen, setGearOpen] = useState(false)

  const speed = frame ? Math.round(frame.speed) : 0
  const rpm = frame ? Math.round(frame.currentEngineRpm) : 0
  const gear = frame ? frame.gear : 0
  const throttle = frame ? Math.round(frame.accelerator * 100) : 0
  const brake = frame ? Math.round(frame.brake * 100) : 0

  // Live gear-ratio optimization from telemetry history
  const gearing = useMemo(() => {
    if (!connected || frames.length < 10 || !appState) return null
    const { tw, ta, tr } = parseTire(appState.tireWR)
    const units = appState.units || { speed: 'mph' }
    const topSpeedKmh = units.speed === 'mph' ? (appState.topspeed || 155) * 1.609 : (appState.topspeed || 250)
    const stockGears = appState.stockGears || [3.5, 2.5, 1.8, 1.4, 1.1, 0.9]
    const input: GearOptimizerInput = {
      frames,
      tireWidth: tw,
      tireAspectRatio: ta,
      rimDiameter: tr,
      redlineRpm: appState.redlineRpm || 7000,
      peakTorqueRpm: appState.peakTorqueRpm || 4500,
      targetTopSpeedKmh: topSpeedKmh,
      currentGearRatios: stockGears,
      currentFinalDrive: appState.stockFd || 3.8,
      minFramesPerGear: 5,
    }
    return optimizeGearing(input)
  }, [connected, frames, appState, onApplyGearing])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Connection */}
      <div style={S.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ 
            width: 8, height: 8, borderRadius: '50%', 
            background: connected ? C.accent : error ? C.red : C.dim,
            boxShadow: connected ? `0 0 8px ${C.accent}` : 'none'
          }} />
          <span style={{ ...S.label, marginBottom: 0 }}>CO-TUNER {connected ? 'CONNECTED' : 'DISCONNECTED'}</span>
        </div>
        
        {!connected ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
              <input
                value={bridgeIp}
                onChange={e => setBridgeIp(e.target.value)}
                placeholder="Bridge IP (PC)"
                style={{
                  ...S.card,
                  padding: '8px 12px',
                  fontFamily: C.fMono,
                  fontSize: 12,
                  color: C.text,
                  background: C.surface
                }}
              />
              <input
                type="number"
                value={bridgePort}
                onChange={e => setBridgePort(Number(e.target.value))}
                placeholder="8080"
                style={{
                  ...S.card,
                  padding: '8px 12px',
                  fontFamily: C.fMono,
                  fontSize: 12,
                  color: C.text,
                  background: C.surface
                }}
              />
            </div>
            <button
              onClick={connect}
              disabled={connecting}
              style={{
                ...S.card,
                padding: '10px 16px',
                background: connecting ? C.surface : `linear-gradient(135deg, ${C.accent} 0%, rgba(0,255,133,0.85) 100%)`,
                border: `1px solid ${connecting ? C.border : C.accent}`,
                color: connecting ? C.muted : C.bg,
                fontFamily: C.fCond,
                fontSize: 13,
                fontWeight: 700,
                cursor: connecting ? 'not-allowed' : 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '0.1em'
              }}
            >
              {connecting ? 'CONNECTING...' : 'CONNECT TO BRIDGE'}
            </button>
            {error && <div style={{ color: C.red, fontSize: 11, fontFamily: C.fBody }}>{error}</div>}
            <div style={{ fontSize: 10, color: C.dim, fontFamily: C.fBody, lineHeight: 1.5 }}>
              Run forza-telemetry-bridge.js on your PC, set Forza Data Out to PC IP:5300
            </div>
          </div>
        ) : (
          <button
            onClick={disconnect}
            style={{
              ...S.card,
              padding: '8px 12px',
              background: C.surface,
              color: C.muted,
              fontFamily: C.fBody,
              fontSize: 11,
              cursor: 'pointer'
            }}
          >
            Disconnect
          </button>
        )}
      </div>
      
      {/* Live Telemetry */}
      {connected && frame && (
        <div style={S.card}>
          <div style={{ ...S.label, marginBottom: 12 }}>LIVE TELEMETRY</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            <div style={{ textAlign: 'center', padding: 8, background: C.surface, borderRadius: 8 }}>
              <div style={{ fontFamily: C.fMono, fontSize: 18, fontWeight: 700, color: C.accent }}>{speed}</div>
              <div style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>KM/H</div>
            </div>
            <div style={{ textAlign: 'center', padding: 8, background: C.surface, borderRadius: 8 }}>
              <div style={{ fontFamily: C.fMono, fontSize: 18, fontWeight: 700, color: rpm > 7000 ? C.red : C.text }}>{rpm}</div>
              <div style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>RPM</div>
            </div>
            <div style={{ textAlign: 'center', padding: 8, background: C.surface, borderRadius: 8 }}>
              <div style={{ fontFamily: C.fMono, fontSize: 18, fontWeight: 700, color: C.blue }}>{gear}</div>
              <div style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>GEAR</div>
            </div>
            <div style={{ textAlign: 'center', padding: 8, background: C.surface, borderRadius: 8 }}>
              <div style={{ fontFamily: C.fMono, fontSize: 12, fontWeight: 600, color: C.text }}>{throttle}% / {brake}%</div>
              <div style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>THR/BRK</div>
            </div>
          </div>
        </div>
      )}
      
      {/* Suggestions */}
      {connected && suggestions.length > 0 && (
        <div style={S.card}>
          <div style={{ ...S.label, marginBottom: 12 }}>CO-TUNER SUGGESTIONS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {suggestions.map((sug, i) => (
              <div key={i} style={{ padding: 12, background: C.surface, borderRadius: 8, borderLeft: `3px solid ${sug.priority === 'high' ? C.red : sug.priority === 'medium' ? C.yellow : C.blue}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 6 }}>
                  <div style={{ fontFamily: C.fCond, fontSize: 14, fontWeight: 600, color: C.text }}>{sug.issue}</div>
                  <span style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>{Math.round(sug.confidence * 100)}%</span>
                </div>
                <div style={{ fontSize: 12, color: C.muted, fontFamily: C.fBody, lineHeight: 1.5, marginBottom: 8 }}>
                  {sug.suggestion}
                </div>
                {sug.applyKey !== undefined && (
                  <button
                    onClick={() => {
                      onApplySuggestion?.(sug.applyKey!, sug.applyDelta ?? 0)
                      setApplied(prev => new Set(prev).add(`${sug.issue}-${sug.suggestion}`))
                    }}
                    disabled={applied.has(`${sug.issue}-${sug.suggestion}`)}
                    style={{
                      padding: '6px 12px',
                      background: applied.has(`${sug.issue}-${sug.suggestion}`) ? C.surface : C.accentLo,
                      border: `1px solid ${applied.has(`${sug.issue}-${sug.suggestion}`) ? C.border : C.accent}40`,
                      color: applied.has(`${sug.issue}-${sug.suggestion}`) ? C.dim : C.accent,
                      borderRadius: 6,
                      fontSize: 11,
                      fontFamily: C.fBody,
                      cursor: applied.has(`${sug.issue}-${sug.suggestion}`) ? 'default' : 'pointer'
                    }}
                  >
                    {applied.has(`${sug.issue}-${sug.suggestion}`) ? 'APPLIED' : sug.action}
                  </button>
                )}
                {sug.applyKey === undefined && (
                  <button style={{
                    padding: '6px 12px',
                    background: C.surface,
                    border: `1px solid ${C.border}`,
                    color: C.muted,
                    borderRadius: 6,
                    fontSize: 11,
                    fontFamily: C.fBody,
                    cursor: 'default'
                  }}>
                    {sug.action}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Gear Optimization */}
      {connected && (
        <div style={S.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ ...S.label, marginBottom: 0 }}>GEAR OPTIMIZER</div>
            <button
              onClick={() => setGearOpen(!gearOpen)}
              style={{
                padding: '4px 10px',
                background: C.surface,
                border: `1px solid ${C.border}`,
                color: C.text,
                borderRadius: 6,
                fontSize: 11,
                fontFamily: C.fBody,
                cursor: 'pointer'
              }}
            >
              {gearOpen ? 'HIDE' : 'SHOW'}
            </button>
          </div>
          {gearOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {!gearing ? (
                <div style={{ fontSize: 11, color: C.muted, fontFamily: C.fBody }}>
                  Collecting telemetry… drive through the gears to get gearing suggestions.
                </div>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 8 }}>
                    <div style={{ background: C.surface, padding: 8, borderRadius: 6, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: C.dim, fontFamily: C.fMono }}>FINAL DRIVE</div>
                      <div style={{ fontFamily: C.fMono, fontSize: 16, fontWeight: 700, color: C.accent }}>{gearing.suggestedFinalDrive.toFixed(2)}</div>
                    </div>
                    <div style={{ background: C.surface, padding: 8, borderRadius: 6, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: C.dim, fontFamily: C.fMono }}>CONFIDENCE</div>
                      <div style={{ fontFamily: C.fMono, fontSize: 16, fontWeight: 700, color: C.text }}>{Math.round(gearing.confidence * 100)}%</div>
                    </div>
                    <div style={{ background: C.surface, padding: 8, borderRadius: 6, textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: C.dim, fontFamily: C.fMono }}>FRAMES</div>
                      <div style={{ fontFamily: C.fMono, fontSize: 16, fontWeight: 700, color: C.text }}>{frames.length}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: C.dim, fontFamily: C.fMono, marginBottom: 6 }}>SUGGESTED RATIOS</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {gearing.suggestedRatios.map((r, i) => (
                      <div key={i} style={{ background: C.surface, padding: 7, borderRadius: 6, textAlign: 'center', border: `1px solid ${C.border}` }}>
                        <div style={{ fontSize: 9, color: C.dim, fontFamily: C.fMono }}>G{i + 1}</div>
                        <div style={{ fontFamily: C.fMono, fontSize: 14, fontWeight: 700, color: C.text }}>{r.toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    {gearing.notes.map((n, i) => (
                      <div key={i} style={{ fontSize: 10, color: C.muted, fontFamily: C.fBody }}>{n}</div>
                    ))}
                  </div>
                  {onApplyGearing && (
                    <button
                      onClick={() => onApplyGearing(gearing.suggestedFinalDrive, gearing.suggestedRatios)}
                      disabled={gearing.confidence === 0}
                      style={{
                        width: '100%',
                        padding: '8px',
                        background: gearing.confidence === 0 ? C.surface : `linear-gradient(135deg, ${C.accent} 0%, rgba(0,255,133,0.85) 100%)`,
                        border: `1px solid ${C.accent}`,
                        color: C.bg,
                        borderRadius: 6,
                        fontFamily: C.fCond,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: gearing.confidence === 0 ? 'not-allowed' : 'pointer',
                        textTransform: 'uppercase',
                        marginTop: 6
                      }}
                    >
                      APPLY GEARING TO TUNE
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
      
      {!connected && (
        <div style={{ ...S.card, textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: 13, color: C.muted, fontFamily: C.fBody, marginBottom: 8 }}>
            Connect to telemetry bridge to get real-time tune suggestions
          </div>
          <div style={{ fontSize: 11, color: C.dim, fontFamily: C.fBody }}>
            Like co-driver, but integrated directly into TuneForge
          </div>
        </div>
      )}
    </div>
  )
}
