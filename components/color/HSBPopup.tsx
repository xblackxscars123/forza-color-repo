import React, { useState } from 'react'
import { CarColor } from '@/types'
import DialogShell from '@/components/ui/DialogShell'
import { hsbToHex } from '@/lib/utils/colorUtils'
import { createSwatchDataUrl } from '@/lib/utils/swatchRenderer'
import { isDualTonePaint } from '@/lib/utils/materialModels'
import { formatHSBSubTick, getSubTickDetails } from '@/lib/utils/forzaSubTick'
import Button from '@/components/ui/Button'
import dynamic from 'next/dynamic'
import { BadgeCheck, Copy, Check, Sliders } from 'lucide-react'

const WebGLPaintPreview = dynamic(() => import('@/components/color/WebGLPaintPreview'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[20vh] min-h-[110px] max-h-[180px] flex items-center justify-center bg-gray-800 rounded-lg animate-pulse">
      <span className="text-gray-400 text-sm">Loading 3D Engine...</span>
    </div>
  )
})

/** Minimum distance kept between the panel and every viewport edge. */
const VIEWPORT_GUTTER = 16

/** Tailwind's `sm` breakpoint, which is what selects the `sm:max-h-*` cap. */
const SM_BREAKPOINT_PX = 640

interface PanelSize {
  width: number
  height: number
}

interface PanelOffset {
  top: number
  left: number
}

const clampToRange = (value: number, min: number, max: number) =>
  max < min ? min : Math.min(Math.max(value, min), max)

/**
 * Anchor-and-clamp placement for the click-anchored variant.
 *
 * The panel stays as close to the click as the viewport allows: the preferred
 * placements (centred on the click, then the four edge-flipped quadrants) are
 * tried in order and the first one that fits inside the gutter wins. When even
 * the best quadrant overflows, the anchor is clamped instead of being
 * abandoned, so the panel can never spill past any viewport edge.
 */
const computeAnchoredOffset = (
  anchor: { clientX: number; clientY: number },
  size: PanelSize,
  viewportWidth: number,
  viewportHeight: number
): PanelOffset => {
  const availableWidth = Math.max(0, viewportWidth - VIEWPORT_GUTTER * 2)
  const availableHeight = Math.max(0, viewportHeight - VIEWPORT_GUTTER * 2)
  const width = Math.min(size.width, availableWidth)
  const height = Math.min(size.height, availableHeight)

  const minTop = VIEWPORT_GUTTER
  const minLeft = VIEWPORT_GUTTER
  const maxTop = Math.max(minTop, viewportHeight - VIEWPORT_GUTTER - height)
  const maxLeft = Math.max(minLeft, viewportWidth - VIEWPORT_GUTTER - width)

  const candidates: PanelOffset[] = [
    { top: anchor.clientY - height / 2, left: anchor.clientX - width / 2 },
    { top: anchor.clientY, left: anchor.clientX },
    { top: anchor.clientY, left: anchor.clientX - width },
    { top: anchor.clientY - height, left: anchor.clientX },
    { top: anchor.clientY - height, left: anchor.clientX - width },
  ]
  const fitsInside = (candidate: PanelOffset) =>
    candidate.top >= minTop &&
    candidate.left >= minLeft &&
    candidate.top <= maxTop &&
    candidate.left <= maxLeft
  const best = candidates.find(fitsInside) || candidates[0]

  return {
    top: clampToRange(best.top, minTop, maxTop),
    left: clampToRange(best.left, minLeft, maxLeft),
  }
}

interface HSBPopupProps {
  color: CarColor | null
  isOpen: boolean
  onClose: () => void
  isDarkMode: boolean
  position?: { clientX: number; clientY: number } | null
}

const HSBPopup: React.FC<HSBPopupProps> = ({ color, isOpen, onClose, isDarkMode, position }) => {
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const [copied, setCopied] = useState(false)
  const openTimeRef = React.useRef<number | null>(null)
  const sessionIdRef = React.useRef<string>('')
  // The DialogShell panel element itself (exposed through its optional
  // `panelRef` prop), so it can be measured and re-clamped directly instead of
  // being reached for from an inner wrapper element.
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const anchorRef = React.useRef<{ clientX: number; clientY: number } | null>(position ?? null)
  const [panelOffset, setPanelOffset] = useState<PanelOffset | null>(null)

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionIdRef.current = localStorage.getItem('forza-session-id') || 'anonymous'
    }
  }, [])

  React.useEffect(() => {
    if (isOpen) {
      openTimeRef.current = Date.now()
    } else if (openTimeRef.current) {
      const duration = (Date.now() - openTimeRef.current) / 1000
      openTimeRef.current = null

      if (duration >= 5 && color) {
        const colorId = `${color.make}-${color.colorName}-${color.year || 'unknown'}`
        fetch('/api/analytics/track-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            color_id: colorId,
            duration_seconds: duration,
            session_id: sessionIdRef.current,
          }),
        })
          .catch(error => {
            console.error('[HSBPopup] Failed to track preview duration:', error)
          })
      }
    }
  }, [isOpen, color])

  /**
   * Measures the live panel and writes the clamped offset. Deliberately
   * idempotent: writes are guarded by equality checks and the state update
   * bails out when the offset has not moved, so repeated calls (layout effect,
   * ResizeObserver, viewport resize) converge instead of thrashing.
   */
  const syncPanelPlacement = React.useCallback(() => {
    if (typeof window === 'undefined') return
    const panel = panelRef.current
    if (!panel) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const availableWidth = Math.max(0, viewportWidth - VIEWPORT_GUTTER * 2)
    const availableHeight = Math.max(0, viewportHeight - VIEWPORT_GUTTER * 2)

    // Pin the width so it cannot feed back into the offset: `w-full` resolves
    // against the overlay's content box, which the offset itself shrinks.
    const cssMaxWidth = parseFloat(getComputedStyle(panel).maxWidth)
    const panelWidth = Math.min(Number.isFinite(cssMaxWidth) ? cssMaxWidth : availableWidth, availableWidth)
    const widthCss = `${panelWidth}px`
    if (panel.style.width !== widthCss) panel.style.width = widthCss

    // Cap the height at the smaller of the class-driven cap and the space that
    // is actually free, so the panel scrolls instead of overflowing on short
    // viewports.
    const classMaxHeight = (viewportWidth >= SM_BREAKPOINT_PX ? 0.85 : 0.95) * viewportHeight
    const maxHeight = Math.max(0, Math.min(classMaxHeight, availableHeight))
    const maxHeightCss = `${maxHeight}px`
    if (panel.style.maxHeight !== maxHeightCss) panel.style.maxHeight = maxHeightCss

    const anchor = anchorRef.current
    if (!anchor) {
      // Centred variant: DialogShell's flex centring already does the work.
      setPanelOffset(null)
      return
    }

    const rect = panel.getBoundingClientRect()
    const next = computeAnchoredOffset(
      anchor,
      { width: rect.width, height: rect.height },
      viewportWidth,
      viewportHeight
    )
    setPanelOffset(prev =>
      prev && Math.abs(prev.top - next.top) < 0.5 && Math.abs(prev.left - next.left) < 0.5 ? prev : next
    )
  }, [])

  React.useLayoutEffect(() => {
    if (!isOpen || !color) {
      setPanelOffset(null)
      return
    }

    anchorRef.current = position ?? null
    syncPanelPlacement()

    const panel = panelRef.current
    const handleViewportChange = () => syncPanelPlacement()
    window.addEventListener('resize', handleViewportChange)
    window.addEventListener('orientationchange', handleViewportChange)

    // The lazily imported WebGL preview swaps its loading skeleton for the real
    // canvas after first paint, so the panel height changes under us. Re-clamp
    // whenever the measured box changes rather than guessing the final height.
    const observer =
      panel && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncPanelPlacement()) : null
    if (panel && observer) observer.observe(panel)

    return () => {
      window.removeEventListener('resize', handleViewportChange)
      window.removeEventListener('orientationchange', handleViewportChange)
      observer?.disconnect()
    }
  }, [isOpen, color, position, syncPanelPlacement])

  if (!isOpen || !color) return null

  const c1 = color.color1 || { h: 0, s: 0, b: 0 }
  const c2 = color.color2 || color.color1 || { h: 0, s: 0, b: 0 }

  const sub1 = formatHSBSubTick(c1)
  const sub2 = formatHSBSubTick(c2)

  const isDual = isDualTonePaint(color.colorType)

  const handleCopyCode = () => {
    let copyText = `Paint: ${color.colorName} (${color.make || 'Forza'})\nType: ${color.colorType || 'Normal'}\n`
    if (isDual) {
      copyText += `Base Coat (X): H:${sub1.h} S:${sub1.s} B:${sub1.b}\nFlake/Highlight (Y): H:${sub2.h} S:${sub2.s} B:${sub2.b}`
    } else {
      copyText += `Color (X): H:${sub1.h} S:${sub1.s} B:${sub1.b}`
    }
    navigator.clipboard.writeText(copyText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const overlayStyle = position
    ? {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999999,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        // Viewport-clamped anchor. Defaults to the gutter until the first
        // measurement lands, so the panel is never painted off-screen.
        paddingTop: panelOffset ? panelOffset.top : VIEWPORT_GUTTER,
        paddingLeft: panelOffset ? panelOffset.left : VIEWPORT_GUTTER,
      }
    : {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999999,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
      }

  return (
    <DialogShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="hsb-popup-title"
      initialFocusRef={closeButtonRef}
      panelRef={panelRef}
      overlayStyle={overlayStyle}
      panelClassName={`p-4 rounded-xl max-w-md w-full shadow-2xl border-2 max-h-[95vh] sm:max-h-[85vh] overflow-y-auto ${
        isDarkMode
          ? 'bg-[#12141F] border-[rgba(255,255,255,0.08)] text-[#F8FAFC] shadow-[0_0_60px_rgba(0,0,0,0.7)]'
          : 'bg-[rgba(245,241,230,0.96)] border-[rgba(0,0,0,0.15)] text-gray-900 shadow-[0_0_30px_rgba(0,0,0,0.2)]'
        }`}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <h3 id="hsb-popup-title" className="font-bold text-sm uppercase tracking-wider">
            Forza HSB Tuning Profile
          </h3>
        </div>
        <Button
          ref={closeButtonRef}
          onClick={onClose}
          onTouchStart={e => {
            e.stopPropagation()
            onClose()
          }}
          variant="ghost"
          size="md"
          className="text-xl min-w-[44px] min-h-[44px]"
          style={{ touchAction: 'manipulation' }}
        >
          ×
        </Button>
      </div>

      <div className="mb-4">
        <WebGLPaintPreview color={color} />
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold flex items-center gap-1.5 text-base leading-snug">
              {color.colorName}
              {color.original_hex && (
                <span title={`Validated against Paintlib (${color.original_hex})`} className="shrink-0 inline-flex items-center">
                  <BadgeCheck className="w-4 h-4 text-green-500" />
                </span>
              )}
            </h3>
            <div className="text-xs opacity-75">{color.make || 'Forza OEM'}</div>
          </div>
          {color.colorType && (
            <div className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40 shrink-0 uppercase tracking-wider font-bold">
              {color.colorType} {isDual && '• DUAL HSB'}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-gray-700/40 space-y-3">
          {isDual ? (
            <div className="space-y-2">
              {/* Layer 1: Base Coat */}
              <div className="bg-black/40 p-3 rounded-lg border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span>LAYER 1 // BASE COAT (PRESS X)</span>
                  <span className="font-mono text-[11px] text-white bg-white/10 px-1.5 py-0.5 rounded">{sub1.formatted}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Hue</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.h}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.hDetails.instruction}</div>
                  </div>
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Sat</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.s}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.sDetails.instruction}</div>
                  </div>
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Bright</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.b}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.bDetails.instruction}</div>
                  </div>
                </div>
              </div>

              {/* Layer 2: Flake / Highlight Coat */}
              <div className="bg-black/40 p-3 rounded-lg border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-purple-400">
                  <span>LAYER 2 // FLAKE / HIGHLIGHT (PRESS Y)</span>
                  <span className="font-mono text-[11px] text-white bg-white/10 px-1.5 py-0.5 rounded">{sub2.formatted}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Hue</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub2.h}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub2.hDetails.instruction}</div>
                  </div>
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Sat</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub2.s}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub2.sDetails.instruction}</div>
                  </div>
                  <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                    <div className="text-[9px] text-gray-400 uppercase">Bright</div>
                    <div className="font-bold text-white whitespace-nowrap leading-tight">{sub2.b}</div>
                    <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub2.bDetails.instruction}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Single Coat Paint */
            <div className="bg-black/40 p-3 rounded-lg border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-blue-400">
                <span>PAINT HSB VALUES (PRESS X)</span>
                <span className="font-mono text-[11px] text-white bg-white/10 px-1.5 py-0.5 rounded">{sub1.formatted}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                  <div className="text-[9px] text-gray-400 uppercase">Hue</div>
                  <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.h}</div>
                  <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.hDetails.instruction}</div>
                </div>
                <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                  <div className="text-[9px] text-gray-400 uppercase">Sat</div>
                  <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.s}</div>
                  <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.sDetails.instruction}</div>
                </div>
                <div className="min-w-0 bg-black/30 p-1.5 rounded border border-white/5">
                  <div className="text-[9px] text-gray-400 uppercase">Bright</div>
                  <div className="font-bold text-white whitespace-nowrap leading-tight">{sub1.b}</div>
                  <div className="text-[8px] text-gray-400 leading-[1.25] break-words">{sub1.bDetails.instruction}</div>
                </div>
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg text-xs uppercase tracking-wider transition-colors shadow-lg shadow-emerald-950/40"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Dual HSB Code!' : 'Copy HSB Tuning Code'}
            </button>
          </div>
        </div>

        {/* Companion Mode Button (Mobile/Tablet Only) */}
        <div className="mt-6 pt-4 border-t border-gray-700/50 flex lg:hidden">
          <a
            href={`/companion?id=${encodeURIComponent(`${color.make}-${color.colorName}-${color.year || 'unknown'}`)}`}
            className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white py-3 px-4 rounded-xl font-medium transition-colors"
            onClick={(e) => {
              // Let the native navigation happen
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v2"/><path d="M2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6"/><path d="M12 16v-4"/><path d="M8 16h8"/><path d="M10 22h4"/></svg>
            Enter Companion Mode
          </a>
        </div>
      </div>
    </DialogShell>
  )
}

export default HSBPopup