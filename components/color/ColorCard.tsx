'use client'

import React, { useState, useCallback, useRef, useMemo } from 'react'
import { createSwatchDataUrl } from '@/lib/utils/swatchRenderer'
import { isDualTonePaint, getMetalFlakeVariant } from '@/lib/utils/materialModels'
import { formatSubTick } from '@/lib/utils/forzaSubTick'
import { CarColor } from '@/types'
import { BadgeCheck, Rotate3D } from 'lucide-react'
import dynamic from 'next/dynamic'

// Lazy-load the Mini 3D Swatch — only loaded when user hovers over a dual-tone swatch
const MiniSwatch3D = dynamic(() => import('@/components/color/MiniSwatch3D'), {
  ssr: false,
  loading: () => null,
})

// Musical note emojis mapped to 8 hue segments
const NOTE_EMOJIS = ['♩', '♪', '♫', '♬', '🎵', '🎶', '🎼', '🎹']
// Corresponding frequencies (C4–C5 pentatonic-ish)
const NOTE_FREQS = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25]

function playNoteForHue(hue: number) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const idx = Math.floor((hue / 360) * 8) % 8
    const freq = NOTE_FREQS[idx]
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(0.18, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.55)
    osc.onended = () => ctx.close()
  } catch {
    // Audio play failed silently
  }
}

function getNoteEmojiForHue(hue: number): string {
  return NOTE_EMOJIS[Math.floor((hue / 360) * 8) % 8]
}

interface ColorCardProps {
  color: CarColor
  onSelect: (_color: CarColor) => void
  onShowInfo?: (_color: CarColor, _position?: { clientX: number; clientY: number }) => void
  isFavorite?: boolean
  onToggleFavorite?: () => void
  isTrending?: boolean
  isCommunityChoice?: boolean
  _isDarkMode?: boolean
}

type PaintFinish =
  'matte' | 'semigloss' | 'gloss' | 'metallic' | 'chrome' | 'pearlescent' | 'default'

function getFinishFromColorType(colorType?: string): PaintFinish {
  const t = (colorType || '').toLowerCase()

  if (t.includes('chrome')) return 'chrome'
  if (t.includes('pearl')) return 'pearlescent'
  if (t.includes('metallic')) return 'metallic'
  if (t.includes('semi') && t.includes('gloss')) return 'semigloss'
  if (t.includes('gloss')) return 'gloss'
  if (t.includes('matte')) return 'matte'

  return 'default'
}

const ColorCard: React.FC<ColorCardProps> = React.memo(
  ({
    color,
    onSelect,
    onShowInfo,
    isFavorite = false,
    onToggleFavorite,
    isTrending = false,
    isCommunityChoice = false,
    _isDarkMode = true,
  }) => {
    const finish = React.useMemo(() => getFinishFromColorType(color.colorType), [color.colorType])
    const isDual = isDualTonePaint(color.colorType)
    const metalFlakeVariant = getMetalFlakeVariant(color)
    const [noteAnim, setNoteAnim] = useState<{
      id: number
      emoji: string
      x: number
      y: number
    } | null>(null)
    const [isHovered, setIsHovered] = useState(false)
    const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const animIdRef = useRef(0)

    const handleSwatchClick = useCallback(
      (e: React.MouseEvent) => {
        const hue = (color.color1?.h ?? 0) * 360
        playNoteForHue(hue)
        const emoji = getNoteEmojiForHue(hue)
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
        const id = ++animIdRef.current
        setNoteAnim({ id, emoji, x: e.clientX - rect.left, y: e.clientY - rect.top })
        setTimeout(() => setNoteAnim(prev => (prev?.id === id ? null : prev)), 900)
        onSelect(color)
      },
      [color, onSelect]
    )

    // Hover state management with a small delay to avoid flicker when moving between cards
    const handleMouseEnter = useCallback(() => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      hoverTimeoutRef.current = setTimeout(() => setIsHovered(true), 150)
    }, [])

    const handleMouseLeave = useCallback(() => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      setIsHovered(false)
    }, [])

    const swatchDataUrl = useMemo(() => {
      return createSwatchDataUrl(color.color1, color.color2, color.colorType)
    }, [color.color1, color.color2, color.colorType])

    return (
      <div
        className="group flex flex-col hover:shadow-xl active:scale-[0.98] transition-transform duration-100"
        style={{
          WebkitTapHighlightColor: 'transparent',
          touchAction: 'manipulation',
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={`w-full h-16 sm:h-20 md:h-24 relative overflow-hidden cursor-pointer focus-ring ${
            finish === 'matte' ? '' : 'shadow-inner'
          } ${finish === 'chrome' || finish === 'pearlescent' ? 'glow-effect' : ''}`}
          style={{
            backgroundImage: `url(${swatchDataUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            WebkitTapHighlightColor: 'transparent',
            touchAction: 'manipulation',
          }}
          role="button"
          tabIndex={0}
          aria-label={`Select color ${color.colorName}`}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              const hue = (color.color1?.h ?? 0) * 360
              playNoteForHue(hue)
              onSelect(color)
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
              const id = ++animIdRef.current
              setNoteAnim({
                id,
                emoji: getNoteEmojiForHue(hue),
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              })
              setTimeout(() => setNoteAnim(prev => (prev?.id === id ? null : prev)), 900)
            }
          }}
          onClick={handleSwatchClick}
        >
          {/* Use enhanced 2D swatch as default background */}
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              backgroundImage: `url(${swatchDataUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: isHovered && isDual ? 0 : 1,
            }}
          />

          {/* Show mini 3D preview on hover for dual-tone paints */}
          {isDual && isHovered && (
            <div className="absolute inset-0 z-[5] animate-fade-in">
              <MiniSwatch3D color={color} autoRotate={true} />
            </div>
          )}

          {/* 3D badge indicator on dual-tone paints */}
          {isDual && (
            <div className="absolute top-1 right-1 z-[15]">
              <span
                className={`inline-flex items-center gap-0.5 text-[8px] font-bold px-1 py-0.5 rounded-full backdrop-blur-sm border transition-all duration-300 ${
                  isHovered
                    ? 'bg-fuchsia-600/80 text-white border-fuchsia-400/60 shadow-lg shadow-fuchsia-900/40'
                    : 'bg-black/40 text-white/70 border-white/10'
                }`}
                title="3D Paint Preview — Hover to see dual-tone color shift"
              >
                <Rotate3D className={`w-2.5 h-2.5 ${isHovered ? 'animate-spin-slow' : ''}`} />
                <span>3D</span>
              </span>
            </div>
          )}

          {/* Color name overlay at top */}
          <div className="absolute top-0 left-0 right-0 px-2 py-1 bg-gradient-to-b from-black/60 to-transparent pointer-events-none z-10">
            <div
              className="text-xs sm:text-sm font-semibold text-white truncate leading-snug flex items-center"
              title={color.colorName}
            >
              {color.colorName}
              {color.original_hex && (
                <span
                  title={`Validated against Paintlib (${color.original_hex})`}
                  className="ml-1 shrink-0 inline-flex items-center"
                >
                  <BadgeCheck className="w-4 h-4 text-green-500" />
                </span>
              )}
            </div>
            <div className="flex gap-1 mt-1">
              {isTrending && (
                <span className="bg-red-600 text-[10px] font-black px-1.5 py-0.5 rounded text-white italic tracking-tight">
                  TRENDING 🔥
                </span>
              )}
              {isCommunityChoice && (
                <span className="bg-blue-600 text-[10px] font-black px-1.5 py-0.5 rounded text-white italic tracking-tight">
                  COMMUNITY CHOICE 🏆
                </span>
              )}
            </div>
          </div>
          {noteAnim && (
            <span
              key={noteAnim.id}
              className="pointer-events-none absolute z-20 select-none text-white text-xl font-bold animate-note-float"
              style={{ left: noteAnim.x, top: noteAnim.y, transform: 'translate(-50%, -50%)' }}
            >
              {noteAnim.emoji}
            </span>
          )}
        </div>
        <div className="px-1.5 sm:px-2 pb-1.5 sm:pb-2 pt-0.5 sm:pt-1 flex flex-col gap-1 w-full relative z-10">
          <div className="mr-2 min-w-0">
            {color.colorType ? (
              <div className="flex flex-col">
                <div className="text-[11px] sm:text-xs text-gray-400 opacity-90 uppercase tracking-wider font-semibold flex items-center gap-1 flex-wrap">
                  <span>{color.colorType}</span>
                  {isDual && (
                    <span
                      className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-1 rounded border border-emerald-500/30"
                      title="Dual HSB Paint (Base Coat + Flake/Highlight)"
                    >
                      DUAL HSB
                    </span>
                  )}
                  {metalFlakeVariant && (
                    <span
                      className={`text-[10px] sm:text-xs font-mono font-bold px-1 rounded border ${
                        metalFlakeVariant === 'high'
                          ? 'text-amber-300 bg-amber-950/60 border-amber-500/40'
                          : 'text-sky-300 bg-sky-950/60 border-sky-500/40'
                      }`}
                      title={`Recommended in-game metal flake intensity: ${metalFlakeVariant.toUpperCase()}`}
                    >
                      {metalFlakeVariant === 'high' ? 'HIGH FLAKE' : 'LOW FLAKE'}
                    </span>
                  )}
                </div>
                <div className="text-[10px] sm:text-xs font-mono opacity-70">
                  {isDual && color.color2 ? (
                    <span
                      title={`Base: ${formatSubTick(color.color1?.h)} ${formatSubTick(color.color1?.s)} ${formatSubTick(color.color1?.b)} | Flake: ${formatSubTick(color.color2?.h)} ${formatSubTick(color.color2?.s)} ${formatSubTick(color.color2?.b)}`}
                    >
                      1: {formatSubTick(color.color1?.h)} {formatSubTick(color.color1?.s)}{' '}
                      {formatSubTick(color.color1?.b)} | 2: {formatSubTick(color.color2?.h)}{' '}
                      {formatSubTick(color.color2?.s)} {formatSubTick(color.color2?.b)}
                    </span>
                  ) : (
                    <span>
                      H:{formatSubTick(color.color1?.h)} S:{formatSubTick(color.color1?.s)} B:
                      {formatSubTick(color.color1?.b)}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-[10px] opacity-0">―</div>
            )}
          </div>
          <div className="flex items-center justify-end gap-0.5 sm:gap-1 shrink-0">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={e => {
                  e.preventDefault()
                  e.stopPropagation()
                  onToggleFavorite()
                }}
                onTouchStart={e => {
                  // Prevent the swatch's onClick from also firing on mobile
                  e.stopPropagation()
                }}
                className={`transition-colors p-2 sm:p-2.5 rounded-full min-w-[48px] min-h-[48px] flex items-center justify-center bamboo-button-ghost relative z-10 active:scale-95 ${
                  isFavorite ? 'text-red-500' : ''
                }`}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <span className="text-lg sm:text-xl">{isFavorite ? '❤️' : '🤍'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={e => {
                e.preventDefault()
                e.stopPropagation()
                if (onShowInfo) {
                  onShowInfo(color, { clientX: e.clientX, clientY: e.clientY })
                } else {
                  onSelect(color)
                }
              }}
              onTouchStart={e => {
                // Prevent the swatch's onClick from also firing on mobile
                e.stopPropagation()
              }}
              className="transition-colors p-2 sm:p-2.5 rounded-full min-w-[48px] min-h-[48px] flex items-center justify-center bamboo-button-ghost relative z-10 active:scale-95"
              aria-label={`Learn more about ${color.colorName}`}
            >
              <span className="text-lg sm:text-xl">ℹ️</span>
            </button>
          </div>
        </div>
      </div>
    )
  }
)

ColorCard.displayName = 'ColorCard'

export default ColorCard
