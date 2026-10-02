'use client'

import { useMemo } from 'react'
import {
  calculateGearingMetrics,
  calculateOptimalFinalDrive,
  validateGearRatios,
  calculateTireCircumference,
  kmhToMph,
  FH6_RATIO_MIN,
  FH6_RATIO_MAX,
  FH6_FINAL_DRIVE_MIN,
  FH6_FINAL_DRIVE_MAX,
  type GearingResult
} from '../../../lib/utils/gearing'
import { type TransmissionSpec } from '../../../lib/utils/transmissionEstimates'

export const MAX_GEARS = 8

export const DEFAULT_RATIOS = [3.46, 2.05, 1.48, 1.13, 0.92, 0.76]
export const DEFAULT_FINAL_DRIVE = 3.15
export const DEFAULT_TIRE_WIDTH = 275
export const DEFAULT_TIRE_ASPECT = 35
export const DEFAULT_RIM_DIAMETER = 19
export const DEFAULT_REDLINE_RPM = 7500
export const DEFAULT_PEAK_TORQUE_RPM = 5500
export const DEFAULT_TARGET_TOP_SPEED = 320

export interface GearRatioState {
  ratios: number[]
  finalDrive: number
  tireWidth: number
  tireAspectRatio: number
  rimDiameter: number
  redlineRpm: number
  peakTorqueRpm: number
}

export interface GearRatioCalculatorProps {
  ratios: number[]
  finalDrive: number
  tireWidth: number
  tireAspectRatio: number
  rimDiameter: number
  redlineRpm: number
  peakTorqueRpm?: number
  targetTopSpeed?: number
  units?: 'metric' | 'imperial'
  stockTransmission?: TransmissionSpec | null
  onChange: (next: GearRatioState) => void
  onOptimizeFinalDrive?: (finalDrive: number) => void
}

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  accent: 'var(--tl-accent, var(--tl-green))',
  border: 'var(--tl-border)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  warn: 'var(--tl-amber, #ffb020)',
  danger: 'var(--tl-red, #ff4d4d)',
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

const INPUT: React.CSSProperties = {
  width: '100%',
  background: C.bg,
  border: '1px solid ' + C.border,
  borderRadius: 6,
  color: C.text,
  fontFamily: C.fMono,
  fontSize: 13,
  padding: '6px 8px',
  accentColor: C.accent
}

const GRID: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: 10
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function toSpeed(kmh: number, units: 'metric' | 'imperial'): number {
  return units === 'imperial' ? kmhToMph(kmh) : kmh
}

function speedUnit(units: 'metric' | 'imperial'): string {
  return units === 'imperial' ? 'mph' : 'km/h'
}

function toFieldId(label: string): string {
  return 'grc-' + label.replace(/[^a-z0-9]+/gi, '-').toLowerCase()
}

interface NumberFieldProps {
  label: string
  value: number
  step?: number
  onChange: (value: number) => void
}

function NumberField({ label, value, step = 0.01, onChange }: NumberFieldProps) {
  const id = toFieldId(label)
  return (
    <div>
      <label style={LABEL} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        aria-label={label}
        type="number"
        style={INPUT}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value)
          onChange(Number.isFinite(parsed) ? parsed : 0)
        }}
      />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: C.bg,
        border: '1px solid ' + C.border,
        borderRadius: 8,
        padding: '8px 10px',
        fontFamily: C.fMono
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.muted,
          marginBottom: 4
        }}
      >
        {label}
      </div>
      <div style={{ color: C.text }}>{value}</div>
    </div>
  )
}

function btnStyle(primary: boolean): React.CSSProperties {
  return {
    cursor: 'pointer',
    border: primary ? 'none' : '1px solid ' + C.border,
    borderRadius: 8,
    padding: '8px 16px',
    fontFamily: C.fMono,
    fontSize: 12,
    letterSpacing: '0.05em',
    fontWeight: 600,
    color: primary ? C.bg : C.text,
    background: primary ? C.accent : 'transparent',
    transition: 'all 0.2s ease'
  }
}

export default function GearRatioCalculator({
  ratios,
  finalDrive,
  tireWidth,
  tireAspectRatio,
  rimDiameter,
  redlineRpm,
  peakTorqueRpm,
  targetTopSpeed = DEFAULT_TARGET_TOP_SPEED,
  units = 'metric',
  stockTransmission = null,
  onChange,
  onOptimizeFinalDrive
}: GearRatioCalculatorProps) {
  const safeRatios = useMemo(
    () => ratios.slice(0, MAX_GEARS).map((r) => (Number.isFinite(r) ? r : 0)),
    [ratios]
  )

  const peakRpm = peakTorqueRpm ?? DEFAULT_PEAK_TORQUE_RPM

  const result: GearingResult | null = useMemo(() => {
    if (safeRatios.length === 0) return null
    return calculateGearingMetrics({
      ratios: safeRatios,
      finalDrive,
      tireWidth,
      tireAspectRatio,
      rimDiameter,
      redlineRpm,
      peakTorqueRpm: peakRpm,
      units
    })
  }, [
    safeRatios,
    finalDrive,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    redlineRpm,
    peakRpm,
    units
  ])

  const validation = useMemo(
    () => validateGearRatios(safeRatios, finalDrive),
    [safeRatios, finalDrive]
  )

  const circumference = useMemo(
    () => calculateTireCircumference(tireWidth, tireAspectRatio, rimDiameter),
    [tireWidth, tireAspectRatio, rimDiameter]
  )

  const currentState: GearRatioState = {
    ratios: safeRatios,
    finalDrive,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    redlineRpm,
    peakTorqueRpm: peakRpm
  }

  const commit = (patch: Partial<GearRatioState>) => {
    onChange({ ...currentState, ...patch })
  }

  const setRatio = (index: number, value: number) => {
    const next = [...safeRatios]
    next[index] = value
    commit({ ratios: next })
  }

  const setGearCount = (count: number) => {
    const target = clamp(Math.round(count), 1, MAX_GEARS)
    const next = [...safeRatios]
    while (next.length > target) next.pop()
    while (next.length < target) {
      const previous = next.length > 0 ? next[next.length - 1] : DEFAULT_RATIOS[0]
      next.push(Number((previous * 0.8).toFixed(3)))
    }
    commit({ ratios: next })
  }

  const resetToStock = () => {
    const stockRatios =
      stockTransmission && stockTransmission.ratios.length > 0
        ? stockTransmission.ratios.slice(0, MAX_GEARS)
        : DEFAULT_RATIOS
    onChange({
      ratios: [...stockRatios],
      finalDrive: stockTransmission?.finalDrive ?? DEFAULT_FINAL_DRIVE,
      tireWidth: DEFAULT_TIRE_WIDTH,
      tireAspectRatio: DEFAULT_TIRE_ASPECT,
      rimDiameter: DEFAULT_RIM_DIAMETER,
      redlineRpm: DEFAULT_REDLINE_RPM,
      peakTorqueRpm: DEFAULT_PEAK_TORQUE_RPM
    })
  }

  const optimizeFinalDrive = () => {
    const topGearRatio = safeRatios[safeRatios.length - 1]
    if (!(topGearRatio > 0) || !(circumference > 0) || !(redlineRpm > 0)) return

    const optimized = calculateOptimalFinalDrive(
      targetTopSpeed,
      redlineRpm,
      circumference,
      topGearRatio
    )
    if (!(optimized.finalDrive > 0)) return

    const nextFinalDrive = Number(optimized.finalDrive.toFixed(3))
    if (onOptimizeFinalDrive) onOptimizeFinalDrive(nextFinalDrive)
    commit({ finalDrive: nextFinalDrive })
  }

  const u = speedUnit(units)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: C.fBody }}>
      <section style={PANEL}>
        <h3 style={{ margin: '0 0 12px', fontFamily: C.fCond, fontSize: 15, color: C.text }}>
          Gearbox
        </h3>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 140 }}>
            <NumberField
              label="Final Drive"
              value={finalDrive}
              onChange={(v) => commit({ finalDrive: v })}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              style={btnStyle(false)}
              onClick={() => setGearCount(safeRatios.length + 1)}
              disabled={safeRatios.length >= MAX_GEARS}
            >
              + Gear
            </button>
            <button
              type="button"
              style={btnStyle(false)}
              onClick={() => setGearCount(safeRatios.length - 1)}
              disabled={safeRatios.length <= 1}
            >
              − Gear
            </button>
          </div>
        </div>

        <div style={GRID}>
          {safeRatios.map((ratio, index) => (
            <NumberField
              key={'gear-' + index}
              label={'Gear ' + (index + 1)}
              value={ratio}
              onChange={(v) => setRatio(index, v)}
            />
          ))}
        </div>
        {stockTransmission && (
          <p style={{ margin: '12px 0 0', fontSize: 11, color: C.dim, fontFamily: C.fMono }}>
            Stock gearbox: {stockTransmission.description} -- final drive{' '}
            {stockTransmission.finalDrive.toFixed(3)}
          </p>
        )}
      </section>

      <section style={PANEL}>
        <h3 style={{ margin: '0 0 12px', fontFamily: C.fCond, fontSize: 15, color: C.text }}>
          Tires &amp; Engine
        </h3>
        <div style={GRID}>
          <NumberField
            label="Tire Width (mm)"
            value={tireWidth}
            step={5}
            onChange={(v) => commit({ tireWidth: v })}
          />
          <NumberField
            label="Aspect Ratio (%)"
            value={tireAspectRatio}
            step={1}
            onChange={(v) => commit({ tireAspectRatio: v })}
          />
          <NumberField
            label="Rim (in)"
            value={rimDiameter}
            step={0.5}
            onChange={(v) => commit({ rimDiameter: v })}
          />
          <NumberField
            label="Redline (rpm)"
            value={redlineRpm}
            step={50}
            onChange={(v) => commit({ redlineRpm: v })}
          />
          <NumberField
            label="Peak Torque (rpm)"
            value={peakRpm}
            step={50}
            onChange={(v) => commit({ peakTorqueRpm: v })}
          />
        </div>
        <p style={{ margin: '10px 0 0', fontSize: 11, color: C.dim, fontFamily: C.fMono }}>
          Rolling circumference: {circumference.toFixed(3)} m
        </p>
      </section>

      {result && (
        <section style={PANEL}>
          <h3 style={{ margin: '0 0 12px', fontFamily: C.fCond, fontSize: 15, color: C.text }}>
            Calculated Metrics
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: C.fMono, fontSize: 12 }}>
              <thead>
                <tr>
                  {['Gear', 'Ratio', '@ Redline (' + u + ')', 'Optimal Shift', 'RPM Drop', 'Flags'].map(
                    (h) => (
                      <th key={h} scope="col" style={{ ...TH, color: C.muted }}>
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {result.gears.map((gear) => {
                  const outOfRange = gear.ratio < FH6_RATIO_MIN || gear.ratio > FH6_RATIO_MAX
                  return (
                    <tr key={gear.gear} style={{ borderTop: '1px solid ' + C.border }}>
                      <td style={TD}>{gear.gear}</td>
                      <td style={{ ...TD, color: outOfRange ? C.danger : C.text }}>
                        {gear.ratio.toFixed(3)}
                      </td>
                      <td style={TD}>{toSpeed(gear.speedAtRedline, units).toFixed(1)}</td>
                      <td style={{ ...TD, color: C.accent }}>
                        {gear.optimalShiftRpm ? Math.round(gear.optimalShiftRpm) + ' rpm' : '—'}
                      </td>
                      <td style={TD}>
                        {gear.rpmDropOnUpshift !== undefined
                          ? Math.round(gear.rpmDropOnUpshift) + ' rpm'
                          : '—'}
                      </td>
                      <td style={{ ...TD, color: outOfRange ? C.danger : C.dim }}>
                        {outOfRange ? 'OUT OF RANGE' : 'ok'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={{ ...GRID, marginTop: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
            <Stat label="Top Speed" value={toSpeed(result.topSpeed, units).toFixed(1) + ' ' + u} />
            <Stat
              label="Top Gear @ Max Speed"
              value={Math.round(result.topGearRpmAtMaxSpeed) + ' rpm'}
            />
            <Stat label="Final Drive" value={result.finalDrive.toFixed(3)} />
          </div>
        </section>
      )}

      {!validation.valid && (
        <section style={{ ...PANEL, borderColor: C.warn }}>
          <h3 style={{ margin: '0 0 8px', fontFamily: C.fCond, fontSize: 14, color: C.warn }}>
            Validation Warnings
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, color: C.text, fontSize: 12, lineHeight: 1.6 }}>
            {validation.warnings.map((warning, i) => (
              <li key={'warn-' + i}>{warning}</li>
            ))}
          </ul>
          <p style={{ margin: '8px 0 0', fontSize: 11, color: C.muted, fontFamily: C.fMono }}>
            FH6 limits — gears {FH6_RATIO_MIN}–{FH6_RATIO_MAX}, final drive {FH6_FINAL_DRIVE_MIN}–
            {FH6_FINAL_DRIVE_MAX}
          </p>
        </section>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" style={btnStyle(true)} onClick={resetToStock}>
          Reset to Stock
        </button>
        <button type="button" style={btnStyle(false)} onClick={optimizeFinalDrive}>
          Optimize Final Drive
        </button>
      </div>
    </div>
  )
}

const TH: React.CSSProperties = {
  textAlign: 'left',
  padding: '6px 8px',
  fontSize: 10,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  fontWeight: 600,
  whiteSpace: 'nowrap'
}

const TD: React.CSSProperties = {
  padding: '6px 8px',
  color: C.text,
  whiteSpace: 'nowrap'
}