'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  calculateGearingMetrics,
  calculateTireCircumference,
  calculateRpmDrop,
  speedAtRpm,
  kmhToMph,
  type GearMetrics,
} from '../../../lib/utils/gearing'

export interface GearLadderChartProps {
  ratios: number[]
  finalDrive: number
  tireWidth: number
  tireAspectRatio: number
  rimDiameter: number
  redlineRpm: number
  peakTorqueRpm?: number
  units: 'metric' | 'imperial'
  height?: number
  className?: string
}

interface BarLayout {
  index: number
  gear: number
  ratio: number
  x: number
  width: number
  startSpeed: number
  shiftSpeed: number
  redlineSpeed: number
  topSpeed: number
  startRpm: number
  shiftRpm: number
  rpmDrop?: number
  peakSpeed?: number
  topY: number
  startY: number
  shiftY: number
  redlineY: number
  peakY?: number
}

interface ChartLayout {
  width: number
  height: number
  maxSpeed: number
  plot: { x: number; y: number; w: number; h: number }
  slot: number
  bars: BarLayout[]
}

interface TooltipState {
  index: number
  x: number
  y: number
}

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  card: 'var(--tl-card, #1a1f26)',
  border: 'var(--tl-border)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  green: 'var(--tl-green, #00ff85)',
  amber: 'var(--tl-amber, #ffb020)',
  red: 'var(--tl-red, #ff4d4d)',
  fMono: "'Share Tech Mono', monospace",
  fBody: "'Barlow', sans-serif",
  fCond: "'Barlow Condensed', sans-serif",
}

const FALLBACK = {
  bg: '#0a0d10',
  surface: '#14181d',
  card: '#1a1f26',
  border: '#283038',
  text: '#eaf2f7',
  muted: '#8899aa',
  dim: '#556270',
  green: '#00ff85',
  amber: '#ffb020',
  red: '#ff4d4d',
}

const PAD = { top: 26, right: 14, bottom: 40, left: 52 }
const REDLINE_ZONE_RATIO = 0.94
const TICK_COUNT = 5

type Palette = typeof FALLBACK

function resolvePalette(el: HTMLElement): Palette {
  const styles = getComputedStyle(el)
  const read = (name: string, fallback: string) => {
    const value = styles.getPropertyValue(name).trim()
    return value || fallback
  }
  return {
    bg: read('--tl-bg', FALLBACK.bg),
    surface: read('--tl-surface', FALLBACK.surface),
    card: read('--tl-card', FALLBACK.card),
    border: read('--tl-border', FALLBACK.border),
    text: read('--tl-text', FALLBACK.text),
    muted: read('--tl-muted', FALLBACK.muted),
    dim: read('--tl-dim', FALLBACK.dim),
    green: read('--tl-green', FALLBACK.green),
    amber: read('--tl-amber', FALLBACK.amber),
    red: read('--tl-red', FALLBACK.red),
  }
}

function toSpeed(kmh: number, units: 'metric' | 'imperial'): number {
  return units === 'imperial' ? kmhToMph(kmh) : kmh
}

function speedUnit(units: 'metric' | 'imperial'): string {
  return units === 'imperial' ? 'mph' : 'km/h'
}

function niceStep(range: number, ticks: number): number {
  if (!(range > 0) || !(ticks > 0)) return 1
  const raw = range / ticks
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const normalized = raw / magnitude
  const factor = normalized >= 5 ? 10 : normalized >= 2 ? 5 : normalized >= 1 ? 2 : 1
  return factor * magnitude
}

function barY(bar: BarLayout, speed: number): number {
  const span = bar.topSpeed - bar.startSpeed
  if (!(span > 0)) return bar.topY
  const ratio = (speed - bar.startSpeed) / span
  return bar.topY + ratio * (bar.startY - bar.topY)
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  palette: Palette,
  units: 'metric' | 'imperial'
): void {
  const { plot, maxSpeed } = layout
  const displayMax = toSpeed(maxSpeed, units)
  const step = niceStep(displayMax, TICK_COUNT)

  ctx.font = "10px 'Share Tech Mono', monospace"
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'

  for (let value = 0; value <= displayMax + step * 0.001; value += step) {
    const y = plot.y + plot.h * (1 - value / displayMax)
    ctx.strokeStyle = palette.border
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(plot.x, Math.round(y) + 0.5)
    ctx.lineTo(plot.x + plot.w, Math.round(y) + 0.5)
    ctx.stroke()
    ctx.fillStyle = palette.dim
    ctx.fillText(String(Math.round(value)), plot.x - 8, y)
  }

  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = palette.muted
  ctx.fillText(speedUnit(units), PAD.left - 44, PAD.top - 12)
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  bar: BarLayout,
  palette: Palette,
  hovered: boolean
): void {
  const { x, width, topY, startY, redlineY, shiftY } = bar
  const trackTop = Math.min(topY, startY)
  const trackBottom = Math.max(topY, startY)

  ctx.fillStyle = palette.card
  ctx.fillRect(x, trackTop, width, trackBottom - trackTop)
  ctx.strokeStyle = palette.border
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, trackTop + 0.5, width - 1, trackBottom - trackTop - 1)

  const segments = [
    { from: bar.startSpeed, to: bar.shiftSpeed, color: palette.green },
    { from: bar.shiftSpeed, to: bar.redlineSpeed, color: palette.amber },
    { from: bar.redlineSpeed, to: bar.topSpeed, color: palette.red },
  ]

  for (const segment of segments) {
    const from = Math.max(segment.from, bar.startSpeed)
    const to = Math.min(segment.to, bar.topSpeed)
    if (!(to > from)) continue

    const yTop = barY(bar, to)
    const yBottom = barY(bar, from)
    ctx.globalAlpha = 0.32
    ctx.fillStyle = segment.color
    ctx.fillRect(x + 1, yTop, width - 2, yBottom - yTop)
    ctx.globalAlpha = 1
    ctx.fillStyle = segment.color
    ctx.fillRect(x + 1, yTop, width - 2, 1.5)
  }

  ctx.globalAlpha = hovered ? 0.85 : 0.4
  ctx.fillStyle = palette.text
  ctx.fillRect(x + 1, shiftY - 1, width - 2, 1.5)
  ctx.globalAlpha = 1

  if (redlineY >= trackTop && redlineY <= trackBottom) {
    ctx.strokeStyle = palette.red
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x - 3, redlineY)
    ctx.lineTo(x, redlineY)
    ctx.stroke()
  }

  if (bar.peakY !== undefined && bar.peakY >= trackTop && bar.peakY <= trackBottom) {
    ctx.strokeStyle = palette.muted
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(x, bar.peakY)
    ctx.lineTo(x + width, bar.peakY)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = palette.muted
    ctx.beginPath()
    ctx.arc(x + width / 2, bar.peakY, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }

  if (bar.rpmDrop !== undefined && bar.rpmDrop > 0) {
    const dropBottom = barY(bar, bar.startSpeed)
    const dropTop = barY(bar, bar.shiftSpeed)

    ctx.strokeStyle = palette.amber
    ctx.lineWidth = 1
    ctx.setLineDash([2, 2])
    ctx.beginPath()
    ctx.moveTo(x + width / 2, dropTop)
    ctx.lineTo(x + width / 2, dropBottom)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = palette.amber
    ctx.beginPath()
    ctx.moveTo(x + width / 2, dropBottom)
    ctx.lineTo(x + width / 2 - 3.5, dropBottom - 5)
    ctx.lineTo(x + width / 2 + 3.5, dropBottom - 5)
    ctx.closePath()
    ctx.fill()
  }

  if (hovered) {
    ctx.strokeStyle = palette.text
    ctx.lineWidth = 1.5
    ctx.strokeRect(x - 0.5, trackTop - 0.5, width + 1, trackBottom - trackTop + 1)
  }
}

function drawLabels(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  palette: Palette,
  hovered: number | null
): void {
  ctx.font = "10px 'Share Tech Mono', monospace"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'

  const labelY = layout.plot.y + layout.plot.h + 6

  for (const bar of layout.bars) {
    const center = bar.x + bar.width / 2
    ctx.fillStyle = hovered === bar.index ? palette.text : palette.muted
    ctx.fillText(String(bar.gear), center, labelY)
    ctx.fillStyle = palette.dim
    ctx.fillText(bar.ratio.toFixed(2), center, labelY + 12)

    if (bar.rpmDrop !== undefined && bar.rpmDrop > 0 && layout.slot >= 58) {
      ctx.fillStyle = palette.amber
      ctx.fillText('-' + Math.round(bar.rpmDrop), center, layout.plot.y + layout.plot.h - 26)
    }
  }
}
export default function GearLadderChart({
  ratios,
  finalDrive,
  tireWidth,
  tireAspectRatio,
  rimDiameter,
  redlineRpm,
  peakTorqueRpm,
  units,
  height = 320,
  className,
}: GearLadderChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [size, setSize] = useState({ width: 0, height })
  const [hovered, setHovered] = useState<number | null>(null)
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)

  useEffect(() => {
    setSize(prev => (prev.height === height ? prev : { ...prev, height }))
  }, [height])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry) return
      const width = entry.contentRect.width
      setSize(prev => (Math.abs(prev.width - width) < 0.5 ? prev : { ...prev, width }))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const safeRatios = useMemo(
    () => ratios.filter(r => Number.isFinite(r) && r > 0).slice(0, 8),
    [ratios]
  )

  const data: GearMetrics[] | null = useMemo(() => {
    if (safeRatios.length === 0) return null
    if (!(redlineRpm > 0) || !(finalDrive > 0)) return null
    return calculateGearingMetrics({
      ratios: safeRatios,
      finalDrive,
      tireWidth,
      tireAspectRatio,
      rimDiameter,
      redlineRpm,
      peakTorqueRpm,
      units,
    }).gears
  }, [
    safeRatios,
    finalDrive,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    redlineRpm,
    peakTorqueRpm,
    units,
  ])

  const topSpeed = useMemo(() => {
    if (!data) return 0
    return data.reduce((acc, g) => Math.max(acc, g.speedAtRedline), 0)
  }, [data])

  const layout: ChartLayout | null = useMemo(() => {
    if (!data || size.width <= 0) return null

    const circumference = calculateTireCircumference(tireWidth, tireAspectRatio, rimDiameter)
    if (!(circumference > 0)) return null

    const width = size.width
    const plot = {
      x: PAD.left,
      y: PAD.top,
      w: Math.max(10, width - PAD.left - PAD.right),
      h: Math.max(40, size.height - PAD.top - PAD.bottom),
    }
    const maxSpeed = topSpeed * 1.04
    if (!(maxSpeed > 0)) return null

    const redlineBand = redlineRpm * REDLINE_ZONE_RATIO
    const slot = plot.w / Math.max(1, data.length)
    const barWidth = Math.max(8, Math.min(slot * 0.6, 58))
    const yFor = (speed: number) => plot.y + plot.h * (1 - speed / maxSpeed)

    const bars: BarLayout[] = data.map((gear, index) => {
      const shiftRpm = gear.optimalShiftRpm ?? redlineRpm
      const previousShiftRpm = index > 0 ? (data[index - 1].optimalShiftRpm ?? redlineRpm) : 0
      const dropRpm =
        index < data.length - 1
          ? calculateRpmDrop(gear.ratio, data[index + 1].ratio, previousShiftRpm || shiftRpm)
          : undefined

      const startRpm = index === 0 ? 0 : Math.max(0, previousShiftRpm - (dropRpm ?? 0))
      const startSpeed = Math.min(
        speedAtRpm(gear.ratio, finalDrive, circumference, startRpm),
        gear.speedAtRedline
      )
      const shiftSpeed = Math.min(
        speedAtRpm(gear.ratio, finalDrive, circumference, shiftRpm),
        gear.speedAtRedline
      )
      const redlineSpeed = Math.min(
        speedAtRpm(gear.ratio, finalDrive, circumference, redlineBand),
        gear.speedAtRedline
      )
      const peakSpeed = gear.speedAtPeakTorque

      return {
        index,
        gear: gear.gear,
        ratio: gear.ratio,
        x: plot.x + slot * index + (slot - barWidth) / 2,
        width: barWidth,
        startSpeed,
        shiftSpeed,
        redlineSpeed,
        topSpeed: gear.speedAtRedline,
        startRpm,
        shiftRpm,
        rpmDrop: index === 0 ? undefined : dropRpm,
        peakSpeed,
        topY: yFor(gear.speedAtRedline),
        startY: yFor(startSpeed),
        shiftY: yFor(shiftSpeed),
        redlineY: yFor(redlineSpeed),
        peakY: peakSpeed !== undefined ? yFor(Math.min(peakSpeed, gear.speedAtRedline)) : undefined,
      }
    })

    return { width, height: size.height, maxSpeed, plot, slot, bars }
  }, [
    data,
    topSpeed,
    size.width,
    size.height,
    tireWidth,
    tireAspectRatio,
    rimDiameter,
    finalDrive,
    redlineRpm,
  ])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || !layout) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const palette = resolvePalette(container)
    const dpr = window.devicePixelRatio || 1

    canvas.width = Math.max(1, Math.round(layout.width * dpr))
    canvas.height = Math.max(1, Math.round(layout.height * dpr))
    canvas.style.width = layout.width + 'px'
    canvas.style.height = layout.height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, layout.width, layout.height)

    drawGrid(ctx, layout, palette, units)
    for (const bar of layout.bars) {
      drawBar(ctx, bar, palette, hovered === bar.index)
    }
    drawLabels(ctx, layout, palette, hovered)
  }, [layout, units, hovered])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (!layout) return

    const withinPlot =
      x >= layout.plot.x &&
      x <= layout.plot.x + layout.plot.w &&
      y >= layout.plot.y &&
      y <= layout.plot.y + layout.plot.h

    if (!withinPlot) {
      setHovered(null)
      setTooltip(null)
      return
    }

    const bar = layout.bars.find(b => x >= b.x - 4 && x <= b.x + b.width + 4)
    if (!bar) {
      setHovered(null)
      setTooltip(null)
      return
    }

    setHovered(bar.index)
    setTooltip({ index: bar.index, x, y })
  }

  const clearHover = () => {
    setHovered(null)
    setTooltip(null)
  }

  const u = speedUnit(units)
  const tooltipGear = tooltip && data ? data[tooltip.index] : null
  const tooltipDrop = tooltip && layout ? layout.bars[tooltip.index].rpmDrop : undefined

  if (!data) {
    return (
      <div
        style={{
          background: C.surface,
          border: '1px solid ' + C.border,
          borderRadius: 12,
          padding: 20,
          fontFamily: C.fBody,
          color: C.muted,
          fontSize: 13,
        }}
      >
        Gear ladder unavailable — provide at least one valid gear ratio.
      </div>
    )
  }
  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        background: C.surface,
        border: '1px solid ' + C.border,
        borderRadius: 12,
        padding: 12,
        fontFamily: C.fBody,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <h3 style={{ margin: 0, fontFamily: C.fCond, fontSize: 15, color: C.text }}>Gear Ladder</h3>
        <span style={{ fontFamily: C.fMono, fontSize: 11, color: C.muted }}>
          Top speed {toSpeed(topSpeed, units).toFixed(1)} {u}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          'Gear ladder, ' +
          data.length +
          ' gears, top speed ' +
          toSpeed(topSpeed, units).toFixed(1) +
          ' ' +
          u
        }
        style={{ display: 'block', width: '100%', touchAction: 'none' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={clearHover}
      />

      {tooltip && tooltipGear && (
        <div
          style={{
            position: 'absolute',
            left: Math.max(0, Math.min(tooltip.x + 14, size.width - 200)),
            top: Math.max(0, Math.min(tooltip.y + 14, size.height - 120)),
            pointerEvents: 'none',
            background: C.bg,
            border: '1px solid ' + C.border,
            borderRadius: 8,
            padding: '8px 10px',
            minWidth: 180,
            fontFamily: C.fMono,
            fontSize: 11,
            lineHeight: 1.55,
            color: C.text,
            zIndex: 5,
          }}
        >
          <div
            style={{
              color: C.muted,
              letterSpacing: '0.14em',
              fontSize: 9,
              marginBottom: 4,
            }}
          >
            GEAR {tooltipGear.gear}
          </div>
          <Row label="Ratio" value={tooltipGear.ratio.toFixed(3)} />
          <Row
            label="@ redline"
            value={toSpeed(tooltipGear.speedAtRedline, units).toFixed(1) + ' ' + u}
          />
          {tooltipGear.speedAtPeakTorque !== undefined && (
            <Row
              label="Peak tq"
              value={
                toSpeed(tooltipGear.speedAtPeakTorque, units).toFixed(1) +
                ' ' +
                u +
                ' @ ' +
                Math.round(peakTorqueRpm ?? 0) +
                ' rpm'
              }
            />
          )}
          <Row
            label="Shift"
            value={
              tooltipGear.optimalShiftRpm !== undefined
                ? Math.round(tooltipGear.optimalShiftRpm) + ' rpm'
                : '—'
            }
            color={C.green}
          />
          <Row
            label="RPM drop"
            value={tooltipDrop !== undefined ? '−' + Math.round(tooltipDrop) + ' rpm' : '—'}
            color={C.amber}
          />
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          marginTop: 8,
          fontFamily: C.fMono,
          fontSize: 10,
          color: C.muted,
        }}
      >
        <Legend color={C.green} label="Power band" />
        <Legend color={C.amber} label="Past shift" />
        <Legend
          color={C.red}
          label={'Redline ' + Math.round(redlineRpm * REDLINE_ZONE_RATIO) + '+'}
        />
        <Legend color={C.muted} label="Peak torque" dashed />
      </div>
    </div>
  )
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
      <span style={{ color: C.dim }}>{label}</span>
      <span style={{ color: color ?? C.text, whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  )
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span
        style={{
          width: 16,
          height: 2,
          display: 'inline-block',
          background: dashed
            ? 'repeating-linear-gradient(to right, ' + color + ' 0 4px, transparent 4px 7px)'
            : color,
        }}
      />
      {label}
    </span>
  )
}
