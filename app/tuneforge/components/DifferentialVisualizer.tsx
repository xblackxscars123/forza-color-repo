'use client'

import { useMemo, useState } from 'react'
import {
  calculateTorqueSplit,
  getDiffSettingsFromTune,
  describeLockBehavior,
  type DiffSettings,
  type DriveType
} from '../../../lib/utils/differential'

export interface DifferentialVisualizerProps {
  appState?: { driveType?: string; [key: string]: unknown } | null
  tunePages: Record<string, any>
  className?: string
}

const C = {
  bg: 'var(--tl-bg, #0b0d10)',
  surface: 'var(--tl-surface, #12151a)',
  accent: 'var(--tl-accent, var(--tl-green, #4ade80))',
  border: 'var(--tl-border, #2a2f38)',
  text: 'var(--tl-text, #e8ecf1)',
  muted: 'var(--tl-muted, #9aa4b2)',
  dim: 'var(--tl-dim, #5f6875)',
  warn: 'var(--tl-amber, #ffb020)',
  danger: 'var(--tl-red, #ff4d4d)',
  front: 'var(--tl-accent, var(--tl-green, #4ade80))',
  rear: 'var(--tl-amber, #ffb020)',
  fMono: "'Share Tech Mono', monospace",
  fBody: "'Barlow', sans-serif",
  fCond: "'Barlow Condensed', sans-serif"
}

const PANEL: React.CSSProperties = {
  background: C.surface,
  border: '1px solid ' + C.border,
  borderRadius: 12,
  padding: 16
}

const LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: C.fMono,
  fontSize: 10,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: C.muted,
  marginBottom: 6,
  fontWeight: 600
}

const BAR_TRANSITION = 'width 0.35s ease, background 0.35s ease'

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function toFieldId(label: string): string {
  return 'diffviz-' + label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
}

function readDriveType(raw: unknown, fallback: DriveType): DriveType {
  const value = String(raw ?? '').trim().toUpperCase()
  if (value === 'FWD' || value === 'RWD' || value === 'AWD') return value
  return fallback
}

interface SliderProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  suffix?: string
  color?: string
  onChange: (_value: number) => void
}

function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = '%',
  color,
  onChange
}: SliderProps) {
  const id = toFieldId(label)
  const safe = Number.isFinite(value) ? clamp(value, min, max) : min
  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 8,
          marginBottom: 4
        }}
      >
        <label style={{ ...LABEL, marginBottom: 0 }} htmlFor={id}>
          {label}
        </label>
        <span style={{ fontFamily: C.fMono, fontSize: 12, color: color ?? C.text }}>
          {Math.round(safe) + suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={safe}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value)
          onChange(Number.isFinite(parsed) ? clamp(parsed, min, max) : min)
        }}
        style={{ width: '100%', accentColor: color ?? C.accent }}
      />
    </div>
  )
}

interface SplitBarProps {
  driveType: DriveType
  front: number
  rear: number
  centerBiasRear: number
}

function SplitBar({ driveType, front, rear, centerBiasRear }: SplitBarProps) {
  const frontPct = clamp(front, 0, 100)
  const rearPct = clamp(rear, 0, 100 - frontPct)
  const isAwd = driveType === 'AWD'
  const boundary = clamp(frontPct, 0, 100)

  return (
    <div>
      <div
        style={{
          position: 'relative',
          height: 34,
          borderRadius: 8,
          border: '1px solid ' + C.border,
          background: C.bg,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: frontPct + '%',
            background: C.front,
            opacity: 0.85,
            transition: BAR_TRANSITION
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: boundary + '%',
            right: 0,
            background: C.rear,
            opacity: 0.85,
            transition: BAR_TRANSITION
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: -2,
            bottom: -2,
            left: boundary + '%',
            width: 3,
            marginLeft: -1.5,
            background: C.text,
            boxShadow: '0 0 6px rgba(0,0,0,0.85)',
            transition: BAR_TRANSITION
          }}
        />
        {isAwd && (
          <div
            style={{
              position: 'absolute',
              left: clamp(centerBiasRear, 0, 100) + '%',
              top: 0,
              bottom: 0,
              borderLeft: '1px dashed ' + C.dim,
              pointerEvents: 'none'
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            fontFamily: C.fMono,
            fontSize: 11,
            fontWeight: 600,
            color: C.bg,
            pointerEvents: 'none'
          }}
        >
          <span>{frontPct > 18 ? frontPct.toFixed(0) + '% FRONT' : ''}</span>
          <span>{rearPct > 18 ? rearPct.toFixed(0) + '% REAR' : ''}</span>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: C.fMono,
          fontSize: 9,
          letterSpacing: '0.16em',
          color: C.dim,
          marginTop: 6
        }}
      >
        <span>FRONT AXLE</span>
        {isAwd ? <span style={{ color: C.muted }}>CENTER {centerBiasRear.toFixed(0)}% REAR</span> : null}
        <span>REAR AXLE</span>
      </div>
    </div>
  )
}

export default function DifferentialVisualizer({
  appState,
  tunePages,
  className
}: DifferentialVisualizerProps) {
  const [throttle, setThrottle] = useState(0)
  const [braking, setBraking] = useState(0)
  const [overrides, setOverrides] = useState<Partial<DiffSettings> | null>(null)

  const fromTune = useMemo(() => getDiffSettingsFromTune(tunePages ?? {}), [tunePages])

  const base: DiffSettings | null = useMemo(() => {
    if (!fromTune) return null
    return { ...fromTune, driveType: readDriveType(appState?.driveType, fromTune.driveType) }
  }, [fromTune, appState])

  const settings: DiffSettings | null = useMemo(() => {
    if (!base) return null
    return { ...base, ...(overrides ?? {}) }
  }, [base, overrides])

  const split = useMemo(() => {
    if (!settings) return null
    return calculateTorqueSplit({
      driveType: settings.driveType,
      frontAccel: settings.frontAccel,
      frontDecel: settings.frontDecel,
      rearAccel: settings.rearAccel,
      rearDecel: settings.rearDecel,
      centerRear: settings.centerRear,
      throttle: throttle / 100,
      braking: braking / 100
    })
  }, [settings, throttle, braking])

  const behavior = useMemo(() => (settings ? describeLockBehavior(settings) : null), [settings])

  if (!settings || !split || !behavior) {
    return (
      <div className={className} style={PANEL}>
        <h3 style={{ margin: '0 0 6px', fontFamily: C.fCond, fontSize: 15, color: C.text }}>
          Differential Visualizer
        </h3>
        <p style={{ margin: 0, fontFamily: C.fMono, fontSize: 12, color: C.dim }}>
          No differential data in this tune.
        </p>
      </div>
    )
  }

  const driveType = settings.driveType
  const isAwd = driveType === 'AWD'
  const showsFront = driveType === 'AWD' || driveType === 'FWD'
  const showsRear = driveType === 'AWD' || driveType === 'RWD'
  const overridden = overrides !== null

  const setLock = (patch: Partial<DiffSettings>) => {
    setOverrides({ ...(overrides ?? {}), ...patch })
  }

  const resetLocks = () => setOverrides(null)

  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: C.fBody }}
    >
      <section style={PANEL}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 12
          }}
        >
          <h3 style={{ margin: 0, fontFamily: C.fCond, fontSize: 15, color: C.text }}>
            Torque Split
          </h3>
          <span
            style={{
              fontFamily: C.fMono,
              fontSize: 10,
              letterSpacing: '0.16em',
              color: C.dim
            }}
          >
            {driveType} · {throttle > 0 ? 'ON POWER' : braking > 0 ? 'BRAKING' : 'COASTING'}
          </span>
        </div>

        <SplitBar
          driveType={driveType}
          front={split.front}
          rear={split.rear}
          centerBiasRear={split.centerBiasRear}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 10,
            marginTop: 14
          }}
        >
          <div
            style={{
              background: C.bg,
              border: '1px solid ' + C.border,
              borderRadius: 8,
              padding: '8px 10px',
              fontFamily: C.fMono
            }}
          >
            <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted }}>
              Front
            </div>
            <div style={{ fontSize: 18, color: C.front }}>{split.front.toFixed(1)}%</div>
          </div>
          <div
            style={{
              background: C.bg,
              border: '1px solid ' + C.border,
              borderRadius: 8,
              padding: '8px 10px',
              fontFamily: C.fMono
            }}
          >
            <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted }}>
              Rear
            </div>
            <div style={{ fontSize: 18, color: C.rear }}>{split.rear.toFixed(1)}%</div>
          </div>
          {isAwd && (
            <div
              style={{
                background: C.bg,
                border: '1px solid ' + C.border,
                borderRadius: 8,
                padding: '8px 10px',
                fontFamily: C.fMono
              }}
            >
              <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted }}>
                Center Bias
              </div>
              <div style={{ fontSize: 18, color: C.text }}>
                {split.centerBiasRear.toFixed(1)}% R
              </div>
            </div>
          )}
        </div>
      </section>

      <section style={PANEL}>
        <span style={LABEL}>Driver Inputs</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 14
          }}
        >
          <Slider
            label="Throttle"
            value={throttle}
            color={C.accent}
            onChange={(v) => {
              setThrottle(v)
              if (v === 0) setBraking(0)
            }}
          />
          <Slider
            label="Braking"
            value={braking}
            color={C.danger}
            onChange={(v) => {
              setBraking(v)
              if (v > 0 && throttle > 0) setThrottle(0)
            }}
          />
        </div>
        <p style={{ margin: '10px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.dim }}>
          Throttle blends the accel lock values in, braking blends the decel lock values in.
        </p>
      </section>

      <section style={PANEL}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 12
          }}
        >
          <span style={{ ...LABEL, marginBottom: 0 }}>
            Lock Overrides {overridden ? '(edited)' : '(from tune)'}
          </span>
          <button
            type="button"
            onClick={resetLocks}
            disabled={!overridden}
            style={{
              cursor: overridden ? 'pointer' : 'not-allowed',
              border: '1px solid ' + C.border,
              borderRadius: 8,
              padding: '6px 12px',
              background: 'transparent',
              color: overridden ? C.text : C.dim,
              fontFamily: C.fMono,
              fontSize: 11,
              letterSpacing: '0.05em',
              fontWeight: 600
            }}
          >
            Reset
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 14
          }}
        >
          {showsFront && (
            <>
              <Slider
                label="Front Accel"
                value={settings.frontAccel}
                color={C.front}
                onChange={(v) => setLock({ frontAccel: v })}
              />
              <Slider
                label="Front Decel"
                value={settings.frontDecel}
                color={C.front}
                onChange={(v) => setLock({ frontDecel: v })}
              />
            </>
          )}
          {showsRear && (
            <>
              <Slider
                label="Rear Accel"
                value={settings.rearAccel}
                color={C.rear}
                onChange={(v) => setLock({ rearAccel: v })}
              />
              <Slider
                label="Rear Decel"
                value={settings.rearDecel}
                color={C.rear}
                onChange={(v) => setLock({ rearDecel: v })}
              />
            </>
          )}
          {isAwd && (
            <Slider
              label="Center Balance (rear)"
              value={settings.centerRear}
              color={C.accent}
              onChange={(v) => setLock({ centerRear: v })}
            />
          )}
        </div>
      </section>

      <section style={PANEL}>
        <span style={LABEL}>Lock Behavior</span>
        <p style={{ margin: '0 0 6px', fontSize: 13, lineHeight: 1.6, color: C.text }}>
          <span style={{ fontFamily: C.fMono, fontSize: 10, letterSpacing: '0.16em', color: C.accent }}>
            ON POWER
          </span>
          <br />
          {behavior.onPower}
        </p>
        <p style={{ margin: '0 0 6px', fontSize: 13, lineHeight: 1.6, color: C.text }}>
          <span style={{ fontFamily: C.fMono, fontSize: 10, letterSpacing: '0.16em', color: C.warn }}>
            OFF POWER
          </span>
          <br />
          {behavior.offPower}
        </p>
        <p style={{ margin: 0, fontFamily: C.fMono, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>
          F accel {Math.round(settings.frontAccel)}% · F decel {Math.round(settings.frontDecel)}% · R
          accel {Math.round(settings.rearAccel)}% · R decel {Math.round(settings.rearDecel)}%
          {isAwd ? ' · center ' + Math.round(settings.centerRear) + '% rear' : ''}
        </p>
      </section>
    </div>
  )
}