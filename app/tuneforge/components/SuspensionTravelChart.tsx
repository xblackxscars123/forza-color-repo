'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  staticSagMm,
  calculateTravelTable,
  getSuspensionInputFromAppState,
  getTravelWarnings,
  DEFAULT_BUMP_STOP_GAP_MM,
  DEFAULT_G_STEPS,
  LB_TO_KG,
  type SuspensionInput,
  type TravelPoint,
  type TravelWarning
} from '../../../lib/utils/suspensionTravel'
import { parseSpringDisplayToNm } from '../../../lib/utils/springUnits'

export interface SuspensionTravelChartProps {
  appState: any
  tunePages: Record<string, any>
  height?: number
  className?: string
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
  fCond: "'Barlow Condensed', sans-serif"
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
  red: '#ff4d4d'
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

const PAD = { top: 26, right: 14, bottom: 36, left: 50 }
const TICK_COUNT = 5

type Palette = typeof FALLBACK
type Level = TravelWarning['level']

interface ChartLayout {
  width: number
  height: number
  maxTravelMm: number
  bumpStopMm: number
  plot: { x: number; y: number; w: number; h: number }
  points: { g: number; x: number; frontMm: number; rearMm: number }[]
  bumpY: number
}

interface TooltipState {
  index: number
  x: number
  y: number
}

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
    red: read('--tl-red', FALLBACK.red)
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function niceStep(range: number, ticks: number): number {
  if (!(range > 0) || !(ticks > 0)) return 1
  const raw = range / ticks
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const normalized = raw / magnitude
  const factor = normalized >= 5 ? 10 : normalized >= 2 ? 5 : normalized >= 1 ? 2 : 1
  return factor * magnitude
}

function levelColor(level: Level): string {
  if (level === 'danger') return C.red
  if (level === 'warn') return C.amber
  return C.green
}

function findRawValue(tunePages: any, key: string): string | null {
  const values = tunePages?.Springs?.values
  if (!Array.isArray(values)) return null
  const hit = values.find((v: any) => typeof v?.key === 'string' && v.key.trim() === key)
  if (!hit) return null
  const raw = typeof hit.value === 'string' ? hit.value : String(hit.value)
  return raw.trim()
}

function parseLeadingNumber(raw: string): number | null {
  const m = raw.match(/-?\d+(?:\.\d+)?/)
  if (!m) return null
  const n = Number.parseFloat(m[0])
  return Number.isFinite(n) ? n : null
}


function parseRideHeightM(raw: string): number | null {
  const value = parseLeadingNumber(raw)
  if (value === null) return null
  return /\bin\b/i.test(raw) ? value * 0.0254 : value * 0.01
}

function rearCornerMassKg(appState: any, front: SuspensionInput): number {
  const state = appState ?? {}
  const weightRaw = Number(state.weight)
  if (!Number.isFinite(weightRaw) || !(weightRaw > 0)) return front.cornerMassKg

  const totalMassKg = state.units?.weight === 'lbs' ? weightRaw * LB_TO_KG : weightRaw
  const distRaw = Number(state.weightDist)
  const frontPct = Number.isFinite(distRaw) && distRaw > 0 && distRaw <= 100 ? distRaw / 100 : 0.5
  const rearPct = 1 - frontPct
  if (!(rearPct > 0)) return front.cornerMassKg
  return (totalMassKg * rearPct) / 2
}

/** Rear input falls back to the front spring and ride height when the rear is unreadable. */
function getRearInput(tunePages: any, front: SuspensionInput, appState: any): SuspensionInput {
  const rawSpring = findRawValue(tunePages, 'Rear Spring')
  const rawRide = findRawValue(tunePages, 'Rear Ride Height')
  const rearSpringNm = rawSpring ? parseSpringDisplayToNm(rawSpring) : null
  const rearRideM = rawRide ? parseRideHeightM(rawRide) : null

  const rear: SuspensionInput = {
    cornerMassKg: rearCornerMassKg(appState, front),
    springRateNm: rearSpringNm && rearSpringNm > 0 ? rearSpringNm : front.springRateNm,
    rideHeightM: rearRideM !== null && rearRideM > 0 ? rearRideM : front.rideHeightM,
    wheelbaseM: front.wheelbaseM
  }
  if (front.trackWidthM !== undefined) rear.trackWidthM = front.trackWidthM
  if (front.bumpStopGapMm !== undefined) rear.bumpStopGapMm = front.bumpStopGapMm
  return rear
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  palette: Palette,
  compact: boolean
): void {
  const { plot, maxTravelMm } = layout
  const step = niceStep(maxTravelMm, TICK_COUNT)

  ctx.font = "10px 'Share Tech Mono', monospace"
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'

  for (let value = 0; value <= maxTravelMm + step * 0.001; value += step) {
    const y = plot.y + plot.h * (1 - value / maxTravelMm)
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
  ctx.fillText('mm', 4, PAD.top - 12)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (const point of layout.points) {
    if (compact && point.g % 1 !== 0) continue
    ctx.fillStyle = palette.dim
    ctx.fillText(point.g.toFixed(1), point.x, plot.y + plot.h + 6)
  }
  ctx.textAlign = 'left'
  ctx.fillText('lateral g', plot.x, plot.y + plot.h + 20)
}

function drawBumpLine(ctx: CanvasRenderingContext2D, layout: ChartLayout, palette: Palette): void {
  const { plot } = layout
  ctx.strokeStyle = palette.amber
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(plot.x, Math.round(layout.bumpY) + 0.5)
  ctx.lineTo(plot.x + plot.w, Math.round(layout.bumpY) + 0.5)
  ctx.stroke()
  ctx.setLineDash([])

  if (plot.w < 150) return
  ctx.fillStyle = palette.amber
  ctx.font = "9px 'Share Tech Mono', monospace"
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText('BUMP STOP', plot.x + plot.w, layout.bumpY - 2)
}

function drawSeries(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  palette: Palette,
  key: 'frontMm' | 'rearMm',
  color: string,
  hovered: number | null
): void {
  const { plot, maxTravelMm } = layout
  const points = layout.points
  if (points.length === 0) return

  const yFor = (mm: number) => plot.y + plot.h * (1 - clamp(mm, 0, maxTravelMm) / maxTravelMm)

  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  points.forEach((point, index) => {
    const y = yFor(point[key])
    if (index === 0) ctx.moveTo(point.x, y)
    else ctx.lineTo(point.x, y)
  })
  ctx.stroke()

  points.forEach((point, index) => {
    const y = yFor(point[key])
    ctx.fillStyle = color
    ctx.globalAlpha = point[key] > layout.bumpStopMm ? 1 : 0.7
    ctx.beginPath()
    ctx.arc(point.x, y, hovered === index ? 4.5 : 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  })
}

function drawHover(
  ctx: CanvasRenderingContext2D,
  layout: ChartLayout,
  palette: Palette,
  hovered: number | null
): void {
  if (hovered === null) return
  const point = layout.points[hovered]
  if (!point) return
  ctx.strokeStyle = palette.text
  ctx.lineWidth = 1
  ctx.setLineDash([2, 3])
  ctx.beginPath()
  ctx.moveTo(point.x, layout.plot.y)
  ctx.lineTo(point.x, layout.plot.y + layout.plot.h)
  ctx.stroke()
  ctx.setLineDash([])
}

interface StatTileProps {
  label: string
  value: string
  detail?: string
  color?: string
}

function StatTile({ label, value, detail, color }: StatTileProps) {
  return (
    <div
      style={{
        minWidth: 0,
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
      <div style={{ color: color ?? C.text, fontSize: 14 }}>{value}</div>
      {detail && (
        <div style={{ fontSize: 10, color: C.dim, marginTop: 2, overflowWrap: 'anywhere' }}>
          {detail}
        </div>
      )}
    </div>
  )
}

function WarningRow({ warning }: { warning: TravelWarning }) {
  const color = levelColor(warning.level)
  return (
    <li
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'flex-start',
        fontSize: 12,
        lineHeight: 1.6,
        color: C.text
      }}
    >
      <span
        aria-hidden="true"
        style={{
          flex: '0 0 auto',
          marginTop: 6,
          width: 6,
          height: 6,
          borderRadius: 3,
          background: color
        }}
      />
      <span style={{ minWidth: 0 }}>
        <span style={{ color, fontFamily: C.fMono, fontSize: 10, letterSpacing: '0.14em' }}>
          {warning.level.toUpperCase()}
        </span>{' '}
        {warning.message}
      </span>
    </li>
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
            : color
        }}
      />
      {label}
    </span>
  )
}

export default function SuspensionTravelChart({
  appState,
  tunePages,
  height = 260,
  className
}: SuspensionTravelChartProps) {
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

  const frontInput: SuspensionInput | null = useMemo(() => {
    try {
      return getSuspensionInputFromAppState(appState, tunePages)
    } catch {
      return null
    }
  }, [appState, tunePages])

  const rearInput: SuspensionInput | null = useMemo(() => {
    if (!frontInput) return null
    try {
      return getRearInput(tunePages, frontInput, appState)
    } catch {
      return null
    }
  }, [appState, tunePages, frontInput])

  const frontTable: TravelPoint[] = useMemo(() => {
    if (!frontInput) return []
    try {
      return calculateTravelTable(frontInput, DEFAULT_G_STEPS).filter(p => Number.isFinite(p.travelMm))
    } catch {
      return []
    }
  }, [frontInput])

  const rearTable: TravelPoint[] = useMemo(() => {
    if (!rearInput) return []
    try {
      return calculateTravelTable(rearInput, DEFAULT_G_STEPS).filter(p => Number.isFinite(p.travelMm))
    } catch {
      return []
    }
  }, [rearInput])

  const frontSag = frontInput ? staticSagMm(frontInput.cornerMassKg, frontInput.springRateNm) : 0
  const rearSag = rearInput ? staticSagMm(rearInput.cornerMassKg, rearInput.springRateNm) : 0
  const bumpStopMm = frontInput?.bumpStopGapMm ?? DEFAULT_BUMP_STOP_GAP_MM

  const warnings: TravelWarning[] = useMemo(() => {
    if (frontTable.length === 0) return []
    try {
      return getTravelWarnings(frontTable)
    } catch {
      return []
    }
  }, [frontTable])

  const layout: ChartLayout | null = useMemo(() => {
    if (frontTable.length === 0 || size.width <= 0) return null

    const width = size.width
    const plot = {
      x: PAD.left,
      y: PAD.top,
      w: Math.max(10, width - PAD.left - PAD.right),
      h: Math.max(40, size.height - PAD.top - PAD.bottom)
    }

    let peak = bumpStopMm
    for (const p of frontTable) if (Number.isFinite(p.travelMm)) peak = Math.max(peak, p.travelMm)
    for (const p of rearTable) if (Number.isFinite(p.travelMm)) peak = Math.max(peak, p.travelMm)
    const maxTravelMm = peak > 0 ? peak * 1.12 : 1

    const gValues = frontTable.map(p => (Number.isFinite(p.g) ? p.g : 0))
    const minG = gValues.length ? Math.min.apply(null, gValues) : 0
    const maxG = gValues.length ? Math.max.apply(null, gValues) : 1
    const gSpan = maxG - minG
    const xFor = (g: number) => plot.x + (gSpan > 0 ? ((g - minG) / gSpan) * plot.w : plot.w / 2)

    const points = frontTable.map((p, index) => ({
      g: p.g,
      x: xFor(p.g),
      frontMm: p.travelMm,
      rearMm: rearTable[index] ? rearTable[index].travelMm : frontSag
    }))

    return {
      width,
      height: size.height,
      maxTravelMm,
      bumpStopMm,
      plot,
      points,
      bumpY: plot.y + plot.h * (1 - clamp(bumpStopMm, 0, maxTravelMm) / maxTravelMm)
    }
  }, [frontTable, rearTable, size.width, size.height, bumpStopMm, frontSag])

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

    const compact = layout.plot.w < 220

    ctx.fillStyle = palette.card
    ctx.fillRect(layout.plot.x, layout.plot.y, layout.plot.w, layout.plot.h)

    drawGrid(ctx, layout, palette, compact)
    drawBumpLine(ctx, layout, palette)
    drawSeries(ctx, layout, palette, 'rearMm', palette.amber, hovered)
    drawSeries(ctx, layout, palette, 'frontMm', palette.green, hovered)
    drawHover(ctx, layout, palette, hovered)
  }, [layout, hovered])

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

    let best = -1
    let bestDist = Infinity
    layout.points.forEach((point, index) => {
      const dist = Math.abs(point.x - x)
      if (dist < bestDist) {
        bestDist = dist
        best = index
      }
    })

    if (best < 0 || bestDist > 32) {
      setHovered(null)
      setTooltip(null)
      return
    }

    setHovered(best)
    setTooltip({ index: best, x, y })
  }

  const clearHover = () => {
    setHovered(null)
    setTooltip(null)
  }

  if (!frontInput) {
    return (
      <div
        className={className}
        style={{
          background: C.surface,
          border: '1px solid ' + C.border,
          borderRadius: 12,
          padding: 16,
          fontFamily: C.fBody,
          color: C.muted,
          fontSize: 13
        }}
      >
        No suspension data in this tune
      </div>
    )
  }

  const tooltipPoint = tooltip && layout ? layout.points[tooltip.index] : null
  const tooltipFront = tooltip ? frontTable[tooltip.index] : null
  const tooltipRear = tooltip ? rearTable[tooltip.index] : null
  const worstLevel: Level = warnings.some(w => w.level === 'danger')
    ? 'danger'
    : warnings.some(w => w.level === 'warn')
      ? 'warn'
      : 'ok'
  const safeF = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : '—')
  const safeW = (n: number) => (Number.isFinite(n) ? n.toFixed(0) : '—')

  return (
    <div
      className={className}
      style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: C.fBody }}
    >
      <div ref={containerRef} style={{ ...PANEL, position: 'relative', width: '100%', minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8
          }}
        >
          <h3 style={{ margin: 0, fontFamily: C.fCond, fontSize: 15, color: C.text }}>
            Suspension Travel
          </h3>
          <span style={{ fontFamily: C.fMono, fontSize: 10, color: C.muted }}>
            Bump stop {safeW(bumpStopMm)}mm
          </span>
        </div>

        {layout ? (
          <>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={
                'Suspension travel in millimetres versus lateral g for the front and rear axles, bump stop at ' +
                safeW(bumpStopMm) +
                ' millimetres'
              }
              style={{ display: 'block', width: '100%', touchAction: 'none' }}
              onPointerMove={handlePointerMove}
              onPointerLeave={clearHover}
            />

            {tooltip && tooltipPoint && tooltipFront && (
              <div
                style={{
                  position: 'absolute',
                  left: clamp(tooltip.x + 14, 0, Math.max(0, size.width - 190)),
                  top: clamp(tooltip.y + 14, 0, Math.max(0, size.height - 110)),
                  pointerEvents: 'none',
                  background: C.bg,
                  border: '1px solid ' + C.border,
                  borderRadius: 8,
                  padding: '8px 10px',
                  minWidth: 170,
                  maxWidth: '80%',
                  fontFamily: C.fMono,
                  fontSize: 11,
                  lineHeight: 1.55,
                  color: C.text,
                  zIndex: 5
                }}
              >
                <div
                  style={{
                    color: C.muted,
                    letterSpacing: '0.14em',
                    fontSize: 9,
                    marginBottom: 4
                  }}
                >
                  {tooltipPoint.g.toFixed(1)} G
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ color: C.green }}>Front</span>
                  <span>{safeF(tooltipFront.travelMm)} mm</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ color: C.amber }}>Rear</span>
                  <span>{tooltipRear ? safeF(tooltipRear.travelMm) + ' mm' : '—'}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginTop: 2,
                    paddingTop: 2,
                    borderTop: '1px solid ' + C.border,
                    color: C.dim
                  }}
                >
                  <span>Bump stop</span>
                  <span style={{ color: tooltipFront.bumpStopEngaged ? C.red : C.muted }}>
                    {tooltipFront.bumpStopEngaged ? 'ENGAGED' : 'clear'}
                  </span>
                </div>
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
                color: C.muted
              }}
            >
              <Legend color={C.green} label="Front" />
              <Legend color={C.amber} label="Rear" />
              <Legend color={C.amber} label={'Bump stop ' + safeW(bumpStopMm) + 'mm'} dashed />
            </div>
          </>
        ) : (
          <div style={{ fontFamily: C.fMono, fontSize: 11, color: C.dim, padding: '12px 0' }}>
            Travel table unavailable — spring rate or corner mass could not be read.
          </div>
        )}
      </div>

      <section style={PANEL}>
        <span style={LABEL}>Static Sag</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 10
          }}
        >
          <StatTile
            label="Front Sag"
            value={safeF(frontSag) + ' mm'}
            detail={safeW(frontInput.springRateNm) + ' N/m · ' + safeW(frontInput.cornerMassKg) + ' kg/corner'}
          />
          <StatTile
            label="Rear Sag"
            value={safeF(rearSag) + ' mm'}
            detail={
              rearInput
                ? safeW(rearInput.springRateNm) + ' N/m · ' + safeW(rearInput.cornerMassKg) + ' kg/corner'
                : 'No rear data'
            }
            color={rearSag > frontSag ? C.amber : C.text}
          />
          <StatTile
            label="Axle Delta"
            value={safeF(rearSag - frontSag) + ' mm'}
            detail="Rear minus front sag"
            color={Math.abs(rearSag - frontSag) < 5 ? C.green : C.amber}
          />
          <StatTile
            label="Ride Height F/R"
            value={
              safeF(frontInput.rideHeightM * 100) +
              ' / ' +
              (rearInput ? safeF(rearInput.rideHeightM * 100) : '—') +
              ' cm'
            }
            detail={'WB ' + safeW(frontInput.wheelbaseM * 100) + ' cm'}
          />
        </div>
      </section>

      {warnings.length > 0 && (
        <section style={{ ...PANEL, borderColor: levelColor(worstLevel) }}>
          <span style={{ ...LABEL, color: levelColor(worstLevel) }}>Travel Warnings</span>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {warnings.map((warning, i) => (
              <WarningRow key={'travel-warn-' + i} warning={warning} />
            ))}
          </ul>
        </section>
      )}

      <section style={PANEL}>
        <span style={LABEL}>Travel Table (mm)</span>
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontFamily: C.fMono, fontSize: 12 }}
          >
            <thead>
              <tr>
                {['Lateral g', 'Front', 'Rear', 'Bump Stop'].map(h => (
                  <th key={h} scope="col" style={{ ...TH, color: C.muted }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {frontTable.map((point, index) => {
                const rear = rearTable[index]
                return (
                  <tr key={'travel-row-' + index} style={{ borderTop: '1px solid ' + C.border }}>
                    <td style={TD}>{point.g.toFixed(1)}</td>
                    <td style={{ ...TD, color: point.bumpStopEngaged ? C.red : C.text }}>
                      {safeF(point.travelMm)}
                    </td>
                    <td style={{ ...TD, color: rear && rear.bumpStopEngaged ? C.amber : C.text }}>
                      {rear ? safeF(rear.travelMm) : '—'}
                    </td>
                    <td style={{ ...TD, color: point.bumpStopEngaged ? C.red : C.dim }}>
                      {point.bumpStopEngaged ? 'ENGAGED' : 'clear'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}