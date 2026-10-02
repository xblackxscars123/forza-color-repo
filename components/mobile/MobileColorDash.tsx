'use client'

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { hsbToHex, rgbToHex } from '@/lib/utils/colorUtils'
import { formatHSBSubTick } from '@/lib/utils/forzaSubTick'

const MOBILE_HARMONY_MODES = {
  'Random Roulette': { icon: '🎰', desc: 'Pure random selection' },
  'JDM Icons': { icon: '🇯🇵', desc: 'Honda, Toyota, Nissan, Mazda, Subaru' },
  'Euro Luxury': { icon: '🇪🇺', desc: 'Mercedes, BMW, Audi, Porsche' },
  'Supercar Squad': { icon: '🏎️', desc: 'Ferrari, Lamborghini, McLaren, Bugatti' },
  'American Muscle': { icon: '🇺🇸', desc: 'Ford, Chevrolet, Dodge' },
  'Forza Horizon': { icon: '🌅', desc: 'Vibrant festival colors' },
  'Motorsport Pro': { icon: '🏁', desc: 'Racing livery colors' },
  'Off-Road': { icon: '🏜️', desc: 'Earth tones and utility colors' },
  'Retro Wave': { icon: '🌆', desc: '80s neon and pastel' },
  'Midnight': { icon: '🌙', desc: 'Deep dark tones' },
  'Tropical': { icon: '🌴', desc: 'Beach and vacation vibes' },
  'Monochrome': { icon: '⬛', desc: 'Single hue variations' },
  'Complementary': { icon: '⚖️', desc: 'Opposite colors on wheel' },
  'Triadic': { icon: '🔺', desc: 'Three evenly spaced colors' },
  'Analogous': { icon: '🌈', desc: 'Adjacent colors on wheel' },
  'Split-Comp': { icon: '🎪', desc: 'Base + two adjacent complements' },
  'Tetradic': { icon: '⬜', desc: 'Four colors forming rectangle' },
  'Warm': { icon: '🔥', desc: 'Reds, oranges, yellows' },
  'Cool': { icon: '❄️', desc: 'Blues, greens, purples' },
  'High Sat': { icon: '💎', desc: 'Vibrant intense colors' },
  'Pastel': { icon: '🍬', desc: 'Soft light colors' },
  'Earth': { icon: '🌿', desc: 'Natural browns and greens' },
  'Neon': { icon: '💡', desc: 'Electric bright colors' },
}

const MAX_COLORS = 12

function generateMobileColor(index: number, mode: string): { h: number; s: number; b: number; name: string; make: string; type: string } {
  const baseHue = (index * 137.508 + Math.random() * 40) % 360
  const h = baseHue / 360
  const s = 0.5 + Math.random() * 0.5
  const b = 0.4 + Math.random() * 0.6

  const makes = ['Honda', 'Toyota', 'Nissan', 'BMW', 'Mercedes', 'Audi', 'Porsche', 'Ford', 'Chevrolet', 'Dodge', 'Ferrari', 'Lamborghini', 'McLaren', 'Mazda', 'Subaru', 'Volkswagen', 'Hyundai', 'Kia']
  const types = ['Solid', 'Gloss', 'Matte', 'Metallic', 'Metal Flake', 'Two-Tone', 'Pearlescent', 'Chrome', 'Semigloss']

  switch (mode) {
    case 'JDM Icons':
      return { h, s, b, name: `JDM ${['Red', 'Blue', 'Silver', 'Black', 'White', 'Orange', 'Yellow', 'Green'][index % 8]}`, make: ['Honda', 'Toyota', 'Nissan', 'Mazda', 'Subaru'][index % 5], type: types[index % types.length] }
    case 'Euro Luxury':
      return { h, s: Math.min(s, 0.7), b: Math.max(b, 0.6), name: `Luxury ${['Silver', 'Black', 'White', 'Blue', 'Red', 'Grey'][index % 6]}`, make: ['Mercedes-Benz', 'BMW', 'Audi', 'Porsche'][index % 4], type: types[index % types.length] }
    case 'Supercar Squad':
      return { h, s: Math.max(s, 0.7), b: Math.max(b, 0.5), name: `Supercar ${['Rosso', 'Giallo', 'Arancio', 'Verde', 'Blu', 'Nero'][index % 6]}`, make: ['Ferrari', 'Lamborghini', 'McLaren', 'Bugatti'][index % 4], type: types[index % types.length] }
    case 'American Muscle':
      return { h, s: Math.max(s, 0.6), b: Math.max(b, 0.5), name: `Muscle ${['Red', 'Blue', 'White', 'Black', 'Orange', 'Yellow'][index % 6]}`, make: ['Ford', 'Chevrolet', 'Dodge'][index % 3], type: types[index % types.length] }
    case 'Forza Horizon':
      return { h, s: Math.max(s, 0.6), b: Math.max(b, 0.6), name: `Horizon ${['Sunset', 'Ocean', 'Forest', 'Desert', 'Festival', 'Neon'][index % 6]}`, make: 'Forza', type: types[index % types.length] }
    case 'Motorsport Pro':
      return { h, s: Math.max(s, 0.5), b: Math.max(b, 0.4), name: `Racing ${['Red', 'Blue', 'White', 'Black', 'Green', 'Orange'][index % 6]}`, make: 'Racing', type: types[index % types.length] }
    case 'Off-Road':
      return { h, s: Math.min(s, 0.5), b: Math.min(b, 0.6), name: `Offroad ${['Sand', 'Dirt', 'Mud', 'Stone', 'Olive', 'Khaki'][index % 6]}`, make: 'Utility', type: types[index % types.length] }
    case 'Retro Wave':
      return { h: ((index * 45) % 360) / 360, s: 0.4 + Math.random() * 0.4, b: 0.7 + Math.random() * 0.3, name: `Retro ${['Pink', 'Cyan', 'Purple', 'Blue', 'Orange', 'Yellow'][index % 6]}`, make: 'Classic', type: types[index % types.length] }
    case 'Midnight':
      return { h, s: Math.min(s, 0.5), b: Math.min(b, 0.35), name: `Midnight ${['Black', 'Navy', 'Charcoal', 'Deep Blue', 'Dark Grey', 'Obsidian'][index % 6]}`, make: 'Stealth', type: types[index % types.length] }
    case 'Tropical':
      return { h: ((baseHue + 160 + index * 30) % 360) / 360, s: Math.max(s, 0.4), b: Math.max(b, 0.5), name: `Tropical ${['Coral', 'Turquoise', 'Sunset', 'Palm', 'Ocean', 'Sand'][index % 6]}`, make: 'Beach', type: types[index % types.length] }
    case 'Monochrome':
      return { h: baseHue / 360, s: Math.random() * 0.3, b: 0.3 + Math.random() * 0.7, name: `Mono ${['Light', 'Mid', 'Dark', 'Pale', 'Deep', 'Shade'][index % 6]}`, make: 'Monochrome', type: types[index % types.length] }
    case 'Complementary': {
      const comp = ((baseHue + 180) % 360) / 360
      return index % 2 === 0 ? { h, s, b, name: `Comp Base`, make: 'Color', type: types[index % types.length] } : { h: comp, s, b, name: `Comp ${index}`, make: 'Color', type: types[index % types.length] }
    }
    case 'Triadic': {
      const hue = ((baseHue + index * 120) % 360) / 360
      return { h: hue, s, b, name: `Triad ${index + 1}`, make: 'Color', type: types[index % types.length] }
    }
    case 'Analogous':
      return { h: ((baseHue + index * 15) % 360) / 360, s, b, name: `Analog ${index + 1}`, make: 'Color', type: types[index % types.length] }
    case 'Split-Comp': {
      const split = index % 2 === 0 ? ((baseHue + 150) % 360) / 360 : ((baseHue + 210) % 360) / 360
      return { h: split, s, b, name: `Split ${index + 1}`, make: 'Color', type: types[index % types.length] }
    }
    case 'Tetradic': {
      const tet = ((baseHue + index * 90) % 360) / 360
      return { h: tet, s, b, name: `Tet ${index + 1}`, make: 'Color', type: types[index % types.length] }
    }
    case 'Warm':
      return { h: ((baseHue % 70) / 360), s: Math.max(s, 0.5), b, name: `Warm ${index + 1}`, make: 'Warm', type: types[index % types.length] }
    case 'Cool':
      return { h: ((140 + baseHue % 160) / 360), s: Math.max(s, 0.4), b, name: `Cool ${index + 1}`, make: 'Cool', type: types[index % types.length] }
    case 'High Sat':
      return { h, s: Math.max(s, 0.75), b, name: `Vivid ${index + 1}`, make: 'Vivid', type: types[index % types.length] }
    case 'Pastel':
      return { h, s: Math.min(s, 0.45), b: Math.max(b, 0.75), name: `Pastel ${index + 1}`, make: 'Soft', type: types[index % types.length] }
    case 'Earth':
      return { h: ((baseHue % 120) / 360), s: Math.min(s, 0.5), b: Math.min(b, 0.55), name: `Earth ${index + 1}`, make: 'Natural', type: types[index % types.length] }
    case 'Neon':
      return { h, s: Math.max(s, 0.8), b: Math.max(b, 0.8), name: `Neon ${index + 1}`, make: 'Electric', type: types[index % types.length] }
    default:
      return { h, s, b, name: `Color ${index + 1}`, make: 'Random', type: types[index % types.length] }
  }
}

export default function MobileColorDash() {
  const [mode, setMode] = useState<keyof typeof MOBILE_HARMONY_MODES>('Random Roulette')
  const [count, setCount] = useState(5)
  const [isSpinning, setIsSpinning] = useState(false)
  const [result, setResult] = useState<{ h: number; s: number; b: number; name: string; make: string; type: string }[]>([])
  const [history, setHistory] = useState<{ h: number; s: number; b: number; name: string; make: string; type: string }[][]>([])
  const [copiedIndex, setCopiedIndex] = useState(-1)
  const rafRef = useRef<number | null>(null)
  const startTimeRef = useRef(0)

  const generate = useCallback((count: number) => {
    return Array.from({ length: count }, (_, i) => generateMobileColor(i, mode))
  }, [mode])

  const spin = useCallback(() => {
    if (isSpinning) return
    setIsSpinning(true)
    startTimeRef.current = Date.now()

    const duration = 1800
    const interval = 60
    let elapsed = 0

    const tick = () => {
      elapsed += interval
      const progress = Math.min(elapsed / duration, 1)
      const currentCount = Math.max(2, Math.floor(progress * count) + (progress < 1 ? Math.floor(Math.random() * 3) : 0))
      const temp = generate(Math.min(currentCount, count))
      setResult(temp)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(() => setTimeout(tick, interval))
      } else {
        const finalResult = generate(count)
        setResult(finalResult)
        setHistory(prev => [finalResult, ...prev.slice(0, 19)])
        setIsSpinning(false)
      }
    }

    rafRef.current = requestAnimationFrame(() => setTimeout(tick, interval))
  }, [isSpinning, count, generate])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const copyColor = useCallback((color: { h: number; s: number; b: number; name: string; make: string; type: string }, index: number) => {
    const sub = formatHSBSubTick(color)
    const text = `Paint: ${color.name} (${color.make})\nType: ${color.type}\nX: H:${sub.h} S:${sub.s} B:${sub.b}`
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(-1), 1200)
  }, [])

  const savePalette = useCallback(() => {
    if (result.length === 0) return
    const name = `${mode} • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    const payload = {
      name,
      description: `Wheelspin ${mode} harmony`,
      tags: mode.toLowerCase().replace(/\s+/g, '-'),
      colors: result.map(c => ({
        colorName: c.name,
        make: c.make,
        colorType: c.type,
        color1: { h: c.h, s: c.s, b: c.b },
        color2: { h: c.h, s: c.s, b: c.b },
      })),
      authorId: localStorage.getItem('forza-session-id') || 'anonymous',
      isPublic: true,
    }

    fetch('/api/palettes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .catch(error => {
        console.error('[MobileColorDash] Failed to save palette:', error)
      })
  }, [result, mode])

  const swatchStyle = useCallback((color: { h: number; s: number; b: number; name: string; make: string; type: string }) => {
    const rgb = hsbToHex(color.h, color.s, color.b)
    return {
      backgroundColor: rgb,
      backgroundImage: color.s > 0.3 && color.b > 0.3 ? `linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)` : 'none',
    }
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-24 select-none">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold font-heading tracking-tight">🎰 Color Wheelspin</h1>
            <p className="text-[11px] text-slate-400 mt-0.5">Mobile Harmony Generator</p>
          </div>
          <a
            href="/"
            className="text-[11px] px-3 py-2 rounded-full border border-white/20 text-slate-300 hover:text-white hover:border-white/40 transition-colors touch-manipulation"
          >
            ← Desktop
          </a>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Mode Selector */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">
            Harmony Mode
          </label>
          <select
            value={mode}
            onChange={e => setMode(e.target.value as keyof typeof MOBILE_HARMONY_MODES)}
            disabled={isSpinning}
            className="w-full p-3 rounded-xl bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-60 touch-manipulation"
          >
            {Object.entries(MOBILE_HARMONY_MODES).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.icon} {key}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-slate-500 mt-1">{MOBILE_HARMONY_MODES[mode]?.desc}</p>
        </div>

        {/* Count */}
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">
            Colors: {count}
          </label>
          <input
            type="range"
            min="2"
            max={MAX_COLORS}
            value={count}
            onChange={e => setCount(Number(e.target.value))}
            disabled={isSpinning}
            className="w-full h-12 accent-emerald-500 disabled:opacity-60 touch-manipulation"
          />
          <div className="flex justify-between text-[9px] text-slate-500 -mt-1">
            <span>2</span>
            <span>{MAX_COLORS}</span>
          </div>
        </div>

        {/* Spin Button */}
        <button
          onClick={spin}
          disabled={isSpinning}
          className={`w-full py-5 rounded-2xl font-bold text-lg tracking-wide transition-all duration-200 active:scale-95 touch-manipulation ${
            isSpinning
              ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 animate-pulse shadow-lg shadow-orange-500/30'
              : 'bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 shadow-lg shadow-emerald-500/20'
          } text-white disabled:opacity-50`}
        >
          {isSpinning ? '🎰 SPINNING...' : '🎰 SPIN THE WHEEL'}
        </button>

        {/* Result */}
        {result.length > 0 && (
          <div className="space-y-3">
            {/* Mode badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{MOBILE_HARMONY_MODES[mode]?.icon}</span>
                <div>
                  <div className="text-sm font-semibold">{mode}</div>
                  <div className="text-[10px] text-slate-400">{result.length} colors</div>
                </div>
              </div>
              <button
                onClick={savePalette}
                className="text-[11px] px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors touch-manipulation active:scale-95"
              >
                💾 Save
              </button>
            </div>

            {/* Swatches */}
            <div className={`grid gap-2 ${result.length <= 4 ? 'grid-cols-2' : result.length <= 6 ? 'grid-cols-3' : 'grid-cols-4'}`}>
              {result.map((color, idx) => {
                const isCopied = copiedIndex === idx
                return (
                  <button
                    key={idx}
                    onClick={() => copyColor(color, idx)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 active:scale-95 touch-manipulation ${
                      idx === 0 ? 'border-white shadow-lg shadow-white/20' : 'border-white/10'
                    }`}
                    style={swatchStyle(color)}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-1.5 text-left">
                      <div className="text-[10px] font-bold text-white truncate leading-tight">
                        {idx === 0 ? '🎯 ' : ''}
                        {color.name}
                      </div>
                      <div className="text-[8px] text-slate-300 truncate">
                        {color.make} • {Math.round(color.h * 360)}°
                      </div>
                    </div>
                    {isCopied && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                        <span className="text-xs font-bold text-emerald-400">COPIED!</span>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Palette strip */}
            <div className="flex rounded-xl overflow-hidden h-10 shadow-inner border border-white/10">
              {result.map((color, idx) => (
                <button
                  key={idx}
                  className="flex-1 cursor-pointer hover:scale-y-110 transition-transform touch-manipulation active:scale-y-110"
                  style={swatchStyle(color)}
                  onClick={() => copyColor(color, idx)}
                  title={`${color.name} - ${color.make}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-xs uppercase tracking-wider text-slate-500 mb-2 font-semibold">
              Recent Spins
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {history.map((spin, sIdx) => (
                <div
                  key={sIdx}
                  className="flex rounded-lg overflow-hidden h-12 min-w-[120px] border border-white/10 shadow-md"
                >
                  {spin.slice(0, 4).map((color, idx) => (
                    <div
                      key={idx}
                      className="flex-1"
                      style={swatchStyle(color)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
