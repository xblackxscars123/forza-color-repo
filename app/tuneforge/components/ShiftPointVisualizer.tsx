'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { calculateShiftPoints, type ShiftPointResult } from '../../../lib/utils/gearing'

export interface ShiftPointVisualizerProps {
  ratios: number[]
  redlineRpm: number
  peakTorqueRpm?: number
  units: 'metric' | 'imperial'
  height?: number
  className?: string
}

type MarkerKind = 'shift' | 'land'

interface Marker {
  id: string
  slot: number
  kind: MarkerKind
  rpm: number
  point: ShiftPointResult
}

interface PlotLayout {
  width: number
  height: number
  maxRpm: number
  slotW: number
  plot: { x: number; y: number; w: number; h: number }
  centers: number[]
  markers: Marker[]
  xFor: (_slot: number) => number
  yFor: (_rpm: number) => number
}

interface HoverState {
  id: string
  x: number
  y: number
}

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  accent: 'var(--tl-accent, var(--tl-green, #00ff85))',
  border: 'var(--tl-border)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  warn: 'var(--tl-amber, #ffb020)',
  danger: 'var(--tl-red, #ff4d4d)',
  fMono: "'Share Tech Mono', monospace",
  fBody: "'Barlow', sans-serif",
  fCond: "'Barlow Condensed', sans-serif",
}

const FALLBACK = {
  bg: '#0a0d10',
  surface: '#14181d',
  accent: '#00ff85',
  border: '#283038',
  text: '#eaf2f7',
  muted: '#8899aa',
  dim: '#556270',
  warn: '#ffb020',
  danger: '#ff4d4d',
}

type Palette = typeof FALLBACK

const PAD = { top: 30, right: 18, bottom: 42, left: 58 }
const TICK_COUNT = 5
const MAX_GEARS = 8
const HIT_RADIUS = 36

function resolvePalette(el: HTMLElement): Palette {
  const styles = getComputedStyle(el)
  const read = (name: string, fallback: string) => {
    const value = styles.getPropertyValue(name).trim()
    return value || fallback
  }
  return {
    bg: read('--tl-bg', FALLBACK.bg),
    surface: read('--tl-surface', FALLBACK.surface),
    accent: read('--tl-accent', read('--tl-green', FALLBACK.accent)),
    border: read('--tl-border', FALLBACK.border),
    text: read('--tl-text', FALLBACK.text),
    muted: read('--tl-muted', FALLBACK.muted),
    dim: read('--tl-dim', FALLBACK.dim),
    warn: read('--tl-amber', FALLBACK.warn),
    danger: read('--tl-red', FALLBACK.danger),
  }
}

function niceStep(range: number, ticks: number): number {
  if (!(range > 0) || !(ticks > 0)) return 1
  const raw = range / ticks
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const normalized = raw / magnitude
  const factor = normalized >= 5 ? 10 : normalized >= 2 ? 5 : normalized >= 1 ? 2 : 1
  return factor * magnitude
}

function unitLabel(units: 'metric' | 'imperial'): string {
  return units === 'imperial' ? 'mph inputs' : 'km/h inputs'
}

function powerPct(value: number): string {
  return (value * 100).toFixed(0) + '%'
}

function drawGrid(ctx: CanvasRenderingContext2D, layout: PlotLayout, palette: Palette): void {
  const { plot, maxRpm } = layout
  const step = niceStep(maxRpm, TICK_COUNT)

  ctx.font = "10px 'Share Tech Mono', monospace"
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'

  for (let value = 0; value <= maxRpm + step * 0.001; value += step) {
    const y = layout.yFor(value)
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
  ctx.fillText('RPM', PAD.left - 46, PAD.top - 14)
}

function drawReferenceLines(
  ctx: CanvasRenderingContext2D,
  layout: PlotLayout,
  palette: Palette,
  redlineRpm: number,
  peakRpm: number
): void {
  const { plot } = layout
  const lines = [
    { rpm: redlineRpm, color: palette.danger, text: 'REDLINE', dashed: false },
    { rpm: peakRpm, color: palette.warn, text: 'PEAK TQ', dashed: true },
  ]

  for (const line of lines) {
    if (!(line.rpm > 0) || line.rpm > layout.maxRpm) continue
    const y = Math.round(layout.yFor(line.rpm)) + 0.5
    ctx.strokeStyle = line.color
    ctx.lineWidth = 1
    ctx.setLineDash(line.dashed ? [4, 4] : [])
    ctx.beginPath()
    ctx.moveTo(plot.x, y)
    ctx.lineTo(plot.x + plot.w, y)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.font = "9px 'Share Tech Mono', monospace"
    ctx.textAlign = 'right'
    ctx.textBaseline = 'bottom'
    ctx.fillStyle = line.color
    ctx.fillText(line.text, plot.x + plot.w - 4, y - 3)
  }
}

function drawShiftLines(
  ctx: CanvasRenderingContext2D,
  layout: PlotLayout,
  palette: Palette,
  hoveredId: string | null
): void {
  for (const marker of layout.markers) {
    if (marker.kind !== 'shift') continue
    const landing = layout.markers.find(
      m => m.kind === 'land' && m.slot === marker.slot + 1 && m.point.gear === marker.point.gear
    )
    if (!landing) continue

    const hovered = hoveredId === marker.id || hoveredId === landing.id
    ctx.strokeStyle = hovered ? palette.text : palette.accent
    ctx.globalAlpha = hovered ? 0.95 : 0.35
    ctx.lineWidth = hovered ? 2 : 1
    ctx.setLineDash(hovered ? [] : [3, 3])
    ctx.beginPath()
    ctx.moveTo(layout.xFor(marker.slot), layout.yFor(marker.rpm))
    ctx.lineTo(layout.xFor(landing.slot), layout.yFor(landing.rpm))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }
}

function drawMarkers(
  ctx: CanvasRenderingContext2D,
  layout: PlotLayout,
  palette: Palette,
  hoveredId: string | null
): void {
  for (const marker of layout.markers) {
    const x = layout.xFor(marker.slot)
    const y = layout.yFor(marker.rpm)
    const hovered = hoveredId === marker.id

    ctx.fillStyle = marker.kind === 'shift' ? palette.accent : palette.muted
    ctx.beginPath()
    ctx.arc(x, y, hovered ? 5 : 3, 0, Math.PI * 2)
    ctx.fill()

    if (hovered) {
      ctx.strokeStyle = marker.kind === 'shift' ? palette.accent : palette.muted
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}

function drawGearLabels(
  ctx: CanvasRenderingContext2D,
  layout: PlotLayout,
  palette: Palette,
  ratios: number[],
  hoveredId: string | null
): void {
  ctx.font = "10px 'Share Tech Mono', monospace"
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const y = layout.plot.y + layout.plot.h + 8

  for (let slot = 0; slot < layout.centers.length; slot++) {
    const center = layout.centers[slot]
    ctx.strokeStyle = palette.border
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(Math.round(center) + 0.5, layout.plot.y)
    ctx.lineTo(Math.round(center) + 0.5, layout.plot.y + layout.plot.h)
    ctx.stroke()

    const active = layout.markers.some(m => m.slot === slot && m.id === hoveredId)
    ctx.fillStyle = active ? palette.text : palette.muted
    ctx.fillText(String(slot + 1), center, y)
    ctx.fillStyle = palette.dim
    ctx.fillText(ratios[slot].toFixed(2), center, y + 12)
  }
}

const TH: React.CSSProperties = {
  textAlign: 'left',
  padding: '6px 8px',
  fontSize: 10,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  fontWeight: 600,
  whiteSpace: 'nowrap',
}

const TD: React.CSSProperties = {
  padding: '6px 8px',
  color: C.text,
  whiteSpace: 'nowrap',
}

export default function ShiftPointVisualizer({
  ratios,
  redlineRpm,
  peakTorqueRpm,
  units,
  height = 300,
  className,
}: ShiftPointVisualizerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [size, setSize] = useState({ width: 0, height })
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [hover, setHover] = useState<HoverState | null>(null)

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
    () => ratios.filter(r => Number.isFinite(r) && r > 0).slice(0, MAX_GEARS),
    [ratios]
  )

  const safeRedline = Number.isFinite(redlineRpm) && redlineRpm > 0 ? redlineRpm : 0
  const peakRpm =
    peakTorqueRpm !== undefined && Number.isFinite(peakTorqueRpm) && peakTorqueRpm > 0
      ? Math.min(peakTorqueRpm, safeRedline)
      : Math.round(safeRedline * 0.7)

  const points: ShiftPointResult[] = useMemo(() => {
    if (safeRatios.length < 2 || !(safeRedline > 0)) return []
    return calculateShiftPoints(safeRatios, safeRedline, peakTorqueRpm)
  }, [safeRatios, safeRedline, peakTorqueRpm])

  const layout: PlotLayout | null = useMemo(() => {
    if (points.length === 0 || size.width <= 0 || !(safeRedline > 0)) return null

    const width = size.width
    const plot = {
      x: PAD.left,
      y: PAD.top,
      w: Math.max(10, width - PAD.left - PAD.right),
      h: Math.max(40, size.height - PAD.top - PAD.bottom),
    }
    const maxRpm = safeRedline * 1.06
    const slotCount = safeRatios.length
    const slotW = plot.w / slotCount
    const centers = safeRatios.map((_, i) => plot.x + slotW * (i + 0.5))
    const xFor = (slot: number) => plot.x + slotW * (slot + 0.5)
    const yFor = (rpm: number) => plot.y + plot.h * (1 - Math.max(0, Math.min(maxRpm, rpm)) / maxRpm)

    const markers: Marker[] = []
    for (const point of points) {
      const slot = point.gear - 1
      if (slot < 0 || slot >= slotCount) continue
      markers.push({ id: 's' + point.gear, slot, kind: 'shift', rpm: point.optimalShiftRpm, point })
      if (slot + 1 < slotCount) {
        markers.push({
          id: 'l' + point.gear,
          slot: slot + 1,
          kind: 'land',
          rpm: point.nextGearRpm,
          point,
        })
      }
    }

    return { width, height: size.height, maxRpm, slotW, plot, centers, markers, xFor, yFor }
  }, [points, safeRatios, safeRedline, size.width, size.height])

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

    drawGrid(ctx, layout, palette)
    drawReferenceLines(ctx, layout, palette, safeRedline, peakRpm)
    drawGearLabels(ctx, layout, palette, safeRatios, hoveredId)
    drawShiftLines(ctx, layout, palette, hoveredId)
    drawMarkers(ctx, layout, palette, hoveredId)
  }, [layout, safeRatios, safeRedline, peakRpm, hoveredId])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!layout) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const withinPlot =
      x >= layout.plot.x &&
      x <= layout.plot.x + layout.plot.w &&
      y >= layout.plot.y &&
      y <= layout.plot.y + layout.plot.h

    let nearest: Marker | null = null
    let nearestDist = Number.POSITIVE_INFINITY
    if (withinPlot) {
      for (const marker of layout.markers) {
        const dx = layout.xFor(marker.slot) - x
        const dy = layout.yFor(marker.rpm) - y
        const dist = Math.hypot(dx, dy)
        if (dist < nearestDist) {
          nearestDist = dist
          nearest = marker
        }
      }
      if (nearestDist > HIT_RADIUS) nearest = null
    }

    setHoveredId(nearest ? nearest.id : null)
    setHover(nearest ? { id: nearest.id, x, y } : null)
  }

  const clearHover = () => {
    setHoveredId(null)
    setHover(null)
  }

  if (points.length === 0) {
    return (
      <div
        className={className}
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
        Shift point visualizer unavailable — provide at least two valid gear ratios and a positive redline.
      </div>
    )
  }

  const hoveredMarker = layout ? layout.markers.find(m => m.id === hover?.id) ?? null : null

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
        <h3 style={{ margin: 0, fontFamily: C.fCond, fontSize: 15, color: C.text }}>
          Shift Point Cross-Plot
        </h3>
        <span style={{ fontFamily: C.fMono, fontSize: 11, color: C.muted }}>
          Redline {Math.round(safeRedline)} · Peak tq {Math.round(peakRpm)} · {unitLabel(units)}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          'Shift point cross-plot for ' +
          points.length +
          ' upshifts, redline ' +
          Math.round(safeRedline) +
          ' rpm'
        }
        style={{ display: 'block', width: '100%', touchAction: 'none' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={clearHover}
      />

      {hover && hoveredMarker && (
        <div
          style={{
            position: 'absolute',
            left: Math.max(0, Math.min(hover.x + 14, size.width - 200)),
            top: Math.max(0, Math.min(hover.y + 14, size.height - 130)),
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
            GEAR {hoveredMarker.point.gear}
            {hoveredMarker.point.gear + 1 <= safeRatios.length
              ? ' -> ' + (hoveredMarker.point.gear + 1)
              : ''}
          </div>
          <Row
            label={hoveredMarker.kind === 'shift' ? 'Shift @' : 'Landing @'}
            value={Math.round(hoveredMarker.rpm) + ' rpm'}
            color={hoveredMarker.kind === 'shift' ? C.accent : C.muted}
          />
          <Row label="Shift" value={Math.round(hoveredMarker.point.optimalShiftRpm) + ' rpm'} />
          <Row label="Next gear" value={Math.round(hoveredMarker.point.nextGearRpm) + ' rpm'} />
          <Row
            label="RPM drop"
            value={
              '-' +
              Math.round(hoveredMarker.point.optimalShiftRpm - hoveredMarker.point.nextGearRpm) +
              ' rpm'
            }
            color={C.warn}
          />
          <Row label="Power @ shift" value={powerPct(hoveredMarker.point.powerAtShift)} />
          <Row label="Power @ land" value={powerPct(hoveredMarker.point.powerAtNextGear)} />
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
        <Legend color={C.accent} label="Shift path" />
        <Legend color={C.danger} label="Redline" />
        <Legend color={C.warn} label="Peak torque" dashed />
      </div>

      <div style={{ overflowX: 'auto', marginTop: 12 }}>
        <table
          style={{ width: '100%', borderCollapse: 'collapse', fontFamily: C.fMono, fontSize: 12 }}
        >
          <caption
            style={{
              captionSide: 'top',
              textAlign: 'left',
              fontFamily: C.fMono,
              fontSize: 10,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: C.muted,
              paddingBottom: 6,
            }}
          >
            Shift deltas ({unitLabel(units)})
          </caption>
          <thead>
            <tr>
              {['From -> To', 'Shift RPM', 'Next Gear RPM', 'RPM Drop', 'Power @ Shift', 'Power @ Next'].map(
                (h) => (
                  <th key={h} scope="col" style={{ ...TH, color: C.muted }}>
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {points.map(point => {
              const drop = point.optimalShiftRpm - point.nextGearRpm
              return (
                <tr
                  key={'shift-' + point.gear}
                  onMouseEnter={() => setHoveredId('s' + point.gear)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ borderTop: '1px solid ' + C.border }}
                >
                  <td style={TD}>
                    {point.gear} -&gt; {point.gear + 1}
                  </td>
                  <td style={{ ...TD, color: C.accent }}>{Math.round(point.optimalShiftRpm)}</td>
                  <td style={TD}>{Math.round(point.nextGearRpm)}</td>
                  <td style={{ ...TD, color: C.warn }}>{Math.round(drop)}</td>
                  <td style={TD}>{powerPct(point.powerAtShift)}</td>
                  <td style={TD}>{powerPct(point.powerAtNextGear)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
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
