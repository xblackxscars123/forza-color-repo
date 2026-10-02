'use client'

import { useMemo, useState } from 'react'
import {
  calculateMechanicalBalance,
  calculateAeroBalance,
  calculateBalanceIndex,
  getBalanceRecommendation,
  getBalanceColor,
  getBalanceProfile,
  resolveBalanceProfileKey,
  BIAS_GREEN_LIMIT,
  BIAS_AMBER_LIMIT
} from '../../../lib/utils/balanceReadout'

export interface TunePageValue {
  key: string
  value: string | number
}

export interface TunePageData {
  values?: TunePageValue[]
  tip?: string
}

export type TunePages = Record<string, TunePageData | null | undefined>

export interface BalanceReadoutAppState {
  tuneId?: string
  weightDist?: number
  [key: string]: unknown
}

export interface BalanceReadoutProps {
  appState: BalanceReadoutAppState | null | undefined
  tunePages: TunePages
  defaultSpeedKmh?: number
  className?: string
}

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  border: 'var(--tl-border)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  green: 'var(--tl-green)',
  amber: 'var(--tl-amber)',
  red: 'var(--tl-red)',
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

const DEFAULT_SPEED_KMH = 200
const MAX_SPEED_KMH = 350

const GAUGE = { cx: 70, cy: 80, r: 52, start: -210, end: 30 }

const ZONES: { from: number; to: number; color: string }[] = [
  { from: -100, to: -BIAS_AMBER_LIMIT, color: C.red },
  { from: -BIAS_AMBER_LIMIT, to: -BIAS_GREEN_LIMIT, color: C.amber },
  { from: -BIAS_GREEN_LIMIT, to: BIAS_GREEN_LIMIT, color: C.green },
  { from: BIAS_GREEN_LIMIT, to: BIAS_AMBER_LIMIT, color: C.amber },
  { from: BIAS_AMBER_LIMIT, to: 100, color: C.red }
]

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180
  return [GAUGE.cx + radius * Math.cos(rad), GAUGE.cy + radius * Math.sin(rad)]
}

function angleFor(value: number): number {
  const v = clamp(value, -100, 100)
  return GAUGE.start + ((v + 100) / 200) * (GAUGE.end - GAUGE.start)
}

function arcPath(fromValue: number, toValue: number, radius: number): string {
  const from = angleFor(fromValue)
  const to = angleFor(toValue)
  if (to <= from) return ''
  const [x1, y1] = polar(from, radius)
  const [x2, y2] = polar(to, radius)
  const largeArc = to - from > 180 ? 1 : 0
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

function formatBias(value: number): string {
  const v = Math.round(value)
  if (v === 0) return '0'
  return v < 0 ? String(v) : '+' + v
}

function biasSide(value: number): string {
  if (Math.abs(value) < 0.5) return 'Neutral'
  return value < 0 ? 'Front' : 'Rear'
}

function toNumber(raw: unknown): number {
  const parsed = parseFloat(String(raw ?? '').replace(/[^0-9.\-]/g, ''))
  return Number.isFinite(parsed) ? parsed : NaN
}

function readValue(tunePages: TunePages, page: string, pattern: RegExp): number | null {
  const rows = tunePages?.[page]?.values
  if (!Array.isArray(rows)) return null
  const row = rows.find((entry) => pattern.test(entry?.key ?? ''))
  if (!row) return null
  const parsed = toNumber(row.value)
  return Number.isFinite(parsed) ? parsed : null
}

interface GaugeProps {
  title: string
  value: number
  detail: string
}

function Gauge({ title, value, detail }: GaugeProps) {
  const color = getBalanceColor(value)
  const needleAngle = angleFor(value)
  const [tipX, tipY] = polar(needleAngle, GAUGE.r - 6)
  const [tailX, tailY] = polar(needleAngle + 180, 10)
  const [zeroX, zeroY] = polar(GAUGE.start, GAUGE.r)
  const [endX, endY] = polar(GAUGE.end, GAUGE.r)

  return (
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          fontFamily: C.fMono,
          fontSize: 10,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.muted,
          marginBottom: 4
        }}
      >
        {title}
      </div>
      <svg
        viewBox="0 0 140 108"
        role="img"
        aria-label={`${title}: ${biasSide(value)} biased ${formatBias(value)}`}
        style={{ width: '100%', maxWidth: 220, display: 'block' }}
      >
        {ZONES.map((zone) => (
          <path
            key={`${zone.from}-${zone.to}`}
            d={arcPath(zone.from, zone.to, GAUGE.r)}
            stroke={zone.color}
            strokeOpacity={0.22}
            strokeWidth={9}
            strokeLinecap="butt"
            fill="none"
          />
        ))}

        <path
          d={arcPath(0, value, GAUGE.r)}
          stroke={color}
          strokeWidth={9}
          strokeLinecap="butt"
          fill="none"
        />

        {[-100, -50, 0, 50, 100].map((tick) => {
          const [x1, y1] = polar(angleFor(tick), GAUGE.r - 6)
          const [x2, y2] = polar(angleFor(tick), GAUGE.r + 6)
          return (
            <line
              key={'tick-' + tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={tick === 0 ? C.text : C.dim}
              strokeWidth={tick === 0 ? 1.5 : 1}
            />
          )
        })}

        <line
          x1={tailX}
          y1={tailY}
          x2={tipX}
          y2={tipY}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={GAUGE.cx} cy={GAUGE.cy} r={4} fill={color} />

        <text
          x={GAUGE.cx}
          y={GAUGE.cy - 16}
          textAnchor="middle"
          fill={color}
          style={{ fontFamily: C.fMono, fontSize: 20, fontWeight: 600 }}
        >
          {formatBias(value)}
        </text>
        <text
          x={GAUGE.cx}
          y={GAUGE.cy - 2}
          textAnchor="middle"
          fill={C.muted}
          style={{ fontFamily: C.fMono, fontSize: 9, letterSpacing: '0.16em' }}
        >
          {biasSide(value).toUpperCase()}
        </text>

        <text x={zeroX} y={zeroY + 14} textAnchor="middle" fill={C.dim} style={{ fontFamily: C.fMono, fontSize: 8 }}>
          -100
        </text>
        <text x={endX} y={endY + 14} textAnchor="middle" fill={C.dim} style={{ fontFamily: C.fMono, fontSize: 8 }}>
          +100
        </text>
      </svg>
      <div style={{ fontFamily: C.fMono, fontSize: 11, color: C.text, marginTop: 2 }}>{detail}</div>
    </div>
  )
}

interface CombinedMeterProps {
  value: number
}

function CombinedMeter({ value }: CombinedMeterProps) {
  const color = getBalanceColor(value)
  const position = ((clamp(value, -100, 100) + 100) / 200) * 100

  return (
    <div>
      <div
        style={{
          position: 'relative',
          height: 22,
          borderRadius: 11,
          border: '1px solid ' + C.border,
          background:
            'linear-gradient(90deg, ' +
            C.red +
            ' 0%, ' +
            C.red +
            ' 35%, ' +
            C.amber +
            ' 35%, ' +
            C.amber +
            ' 45%, ' +
            C.green +
            ' 45%, ' +
            C.green +
            ' 55%, ' +
            C.amber +
            ' 55%, ' +
            C.amber +
            ' 65%, ' +
            C.red +
            ' 65%, ' +
            C.red +
            ' 100%)',
          opacity: 0.85
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: position + '%',
            top: -4,
            width: 3,
            height: 30,
            marginLeft: -1.5,
            borderRadius: 2,
            background: C.text,
            boxShadow: '0 0 6px rgba(0,0,0,0.8)'
          }}
        />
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
        <span>FRONT BIASED</span>
        <span style={{ color: C.muted }}>NEUTRAL</span>
        <span>REAR BIASED</span>
      </div>
      <div style={{ fontFamily: C.fMono, fontSize: 22, color, marginTop: 4 }}>
        {formatBias(value)}
      </div>
    </div>
  )
}

export default function BalanceReadout({
  appState,
  tunePages,
  defaultSpeedKmh = DEFAULT_SPEED_KMH,
  className
}: BalanceReadoutProps) {
  const [speedKmh, setSpeedKmh] = useState(defaultSpeedKmh)

  const inputs = useMemo(() => {
    const frontSpring = readValue(tunePages, 'Springs', /front\s*spring/i)
    const rearSpring = readValue(tunePages, 'Springs', /rear\s*spring/i)
    const frontARB = readValue(tunePages, 'Antiroll Bars', /front\s*(?:arb|anti)/i)
    const rearARB = readValue(tunePages, 'Antiroll Bars', /rear\s*(?:arb|anti)/i)
    const frontDownforce = readValue(tunePages, 'Aero', /front\s*downforce/i)
    const rearDownforce = readValue(tunePages, 'Aero', /rear\s*downforce/i)
    const weightDist = toNumber(appState?.weightDist)

    return {
      frontSpring: frontSpring ?? 0,
      rearSpring: rearSpring ?? 0,
      frontARB: frontARB ?? 0,
      rearARB: rearARB ?? 0,
      frontDownforce: frontDownforce ?? 0,
      rearDownforce: rearDownforce ?? 0,
      weightDist: Number.isFinite(weightDist) ? weightDist : 50,
      hasSprings: frontSpring !== null && rearSpring !== null,
      hasARB: frontARB !== null && rearARB !== null,
      hasAero: frontDownforce !== null && rearDownforce !== null
    }
  }, [appState, tunePages])

  const tuneType = String(appState?.tuneId ?? 'general')
  const profile = getBalanceProfile(tuneType)

  const mechanical = useMemo(
    () =>
      calculateMechanicalBalance(
        inputs.frontSpring,
        inputs.rearSpring,
        inputs.frontARB,
        inputs.rearARB,
        inputs.weightDist
      ),
    [inputs]
  )

  const aero = useMemo(
    () => calculateAeroBalance(inputs.frontDownforce, inputs.rearDownforce, speedKmh),
    [inputs, speedKmh]
  )

  const balanceIndex = useMemo(
    () => calculateBalanceIndex(mechanical, aero, tuneType),
    [mechanical, aero, tuneType]
  )

  const recommendation = useMemo(() => getBalanceRecommendation(balanceIndex), [balanceIndex])

  const springDetail = inputs.hasSprings
    ? inputs.frontSpring.toFixed(1) + ' F / ' + inputs.rearSpring.toFixed(1) + ' R'
    : 'No spring data'
  const arbDetail =
    (inputs.hasARB ? inputs.frontARB.toFixed(1) + ' / ' + inputs.rearARB.toFixed(1) : '-- / --') +
    ' · ' +
    inputs.weightDist.toFixed(1) +
    '% F'
  const aeroDetail = inputs.hasAero
    ? inputs.frontDownforce.toFixed(0) + ' F / ' + inputs.rearDownforce.toFixed(0) + ' R @ ' + speedKmh + ' km/h'
    : 'No aero data — mechanical only'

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
            Balance Readout
          </h3>
          <span style={{ fontFamily: C.fMono, fontSize: 10, letterSpacing: '0.16em', color: C.dim }}>
            {resolveBalanceProfileKey(tuneType).toUpperCase()} ·{' '}
            {Math.round(profile.mechanicalWeight * 100)}/
            {Math.round(profile.aeroWeight * 100)} MECH/AERO
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 18
          }}
        >
          <Gauge title="Mechanical" value={mechanical} detail={'Springs ' + springDetail} />
          <Gauge title="Aero" value={aero} detail={aeroDetail} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 150, flex: '1 1 150px' }}>
            <span style={LABEL}>ARB / Weight</span>
            <div style={{ fontFamily: C.fMono, fontSize: 12, color: C.text }}>{arbDetail}</div>
          </div>
          <div style={{ minWidth: 200, flex: '2 1 200px' }}>
            <label style={LABEL} htmlFor="balance-readout-speed">
              Reference Speed {speedKmh} km/h
            </label>
            <input
              id="balance-readout-speed"
              type="range"
              min={0}
              max={MAX_SPEED_KMH}
              step={5}
              value={speedKmh}
              onChange={(e) => setSpeedKmh(clamp(parseInt(e.target.value, 10) || 0, 0, MAX_SPEED_KMH))}
              style={{ width: '100%', accentColor: C.green }}
            />
          </div>
        </div>
      </section>

      <section style={PANEL}>
        <span style={LABEL}>Combined Balance Index</span>
        <CombinedMeter value={balanceIndex} />
      </section>

      <section style={{ ...PANEL, borderColor: recommendation.color }}>
        <span style={{ ...LABEL, color: recommendation.color }}>{recommendation.label}</span>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: C.text }}>{recommendation.action}</p>
        <p style={{ margin: '10px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>
          Mechanical {formatBias(mechanical)} · Aero {formatBias(aero)} · Index {formatBias(balanceIndex)} ·
          Green +/-{BIAS_GREEN_LIMIT} · Amber +/-{BIAS_AMBER_LIMIT}
        </p>
      </section>
    </div>
  )
}