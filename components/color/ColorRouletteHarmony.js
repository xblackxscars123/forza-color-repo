'use client'

import React, { useState, useMemo, useCallback } from 'react'
import SaveGeneratedPaletteModal from '@/components/palettes/SaveGeneratedPaletteModal'
import { formatHSBSubTick } from '@/lib/utils/forzaSubTick'

const HARMONY_MODES = {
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
  Monochromatic: { icon: '🎯', desc: 'Same hue, different saturation/brightness' },
  Complementary: { icon: '⚖️', desc: 'Opposite colors on color wheel' },
  Triadic: { icon: '🔺', desc: 'Three evenly spaced colors' },
  Analogous: { icon: '🌈', desc: 'Adjacent colors on wheel' },
  'Split-Complementary': { icon: '🎪', desc: 'Base + two adjacent to complement' },
  Tetradic: { icon: '⬜', desc: 'Four colors forming rectangle' },
  'Split-Comp': { icon: '🎪', desc: 'Base + two adjacent complements' },
  Warm: { icon: '🔥', desc: 'Reds, oranges, yellows' },
  Cool: { icon: '❄️', desc: 'Blues, greens, purples' },
  'High Sat': { icon: '💎', desc: 'Vibrant intense colors' },
  Pastel: { icon: '🍬', desc: 'Soft light colors' },
  Earth: { icon: '🌿', desc: 'Natural browns and greens' },
  Neon: { icon: '💡', desc: 'Electric bright colors' },
  'Brand Harmony': { icon: '🏷️', desc: 'Colors from same manufacturer' },
}

const hsbToHex = (h, s, b) => {
  const c = b * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = b - c
  let r = 0, g = 0, bl = 0

  if (h >= 0 && h < 60) { r = c; g = x; bl = 0 }
  else if (h >= 60 && h < 120) { r = x; g = c; bl = 0 }
  else if (h >= 120 && h < 180) { r = 0; g = c; bl = x }
  else if (h >= 180 && h < 240) { r = 0; g = x; bl = c }
  else if (h >= 240 && h < 300) { r = x; g = 0; bl = c }
  else { r = c; g = 0; bl = x }

  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`
}

const CATEGORIES = {
  'All Colors': { makes: [], colors: [] },
  'JDM': { makes: ['Honda', 'Toyota', 'Nissan', 'Mazda', 'Subaru'], colors: [] },
  'Luxury': { makes: ['Mercedes-Benz', 'BMW', 'Audi', 'Porsche'], colors: [] },
  'Supercars': { makes: ['Ferrari', 'Lamborghini', 'McLaren', 'Bugatti'], colors: [] },
  'American': { makes: ['Ford', 'Chevrolet', 'Dodge'], colors: [] },
  'Racing': { makes: [], colors: ['racing', 'sport', 'competition', 'gt'] },
  'Offroad': { makes: [], colors: ['offroad', 'mud', 'earth', 'utility'] },
  'Retro': { makes: [], colors: ['classic', 'vintage', 'retro'] },
}

const ColorRouletteHarmony = ({ colors, isDarkMode, onColorSelect, onHarmonyGenerated }) => {
  const [harmonyMode, setHarmonyMode] = useState('Random Roulette')
  const [category, setCategory] = useState('All Colors')
  const [harmonySize, setHarmonySize] = useState(5)
  const [isSpinning, setIsSpinning] = useState(false)
  const [currentHarmony, setCurrentHarmony] = useState([])
  const [animateResultKey, setAnimateResultKey] = useState(0)
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)

  const filteredColors = useMemo(() => {
    const config = CATEGORIES[category]
    return colors.filter(color => {
      if (!color || !color.color1) return false
      const makeMatch = config.makes.length === 0 || config.makes.includes(color.make)
      const colorMatch =
        config.colors.length === 0 ||
        config.colors.some(c => color.colorName.toLowerCase().includes(c))
      return makeMatch && (config.colors.length === 0 || colorMatch)
    })
  }, [colors, category])

  const isWarmColor = useCallback(hue => (hue >= 0 && hue <= 70) || (hue >= 300 && hue <= 360), [])
  const isCoolColor = useCallback(hue => hue >= 140 && hue <= 300, [])

  const getSeasonalColors = useCallback((season, colors) => {
    return colors.filter(color => {
      const h = color.color1.h * 360
      const s = color.color1.s
      const b = color.color1.b

      switch (season) {
        case 'Spring':
          return b > 0.6 && s > 0.3 && (isCoolColor(h) || (h >= 60 && h <= 120))
        case 'Summer':
          return b > 0.5 && s > 0.5 && isWarmColor(h)
        case 'Fall':
          return b < 0.7 && s > 0.4 && ((h >= 15 && h <= 45) || (h >= 300 && h <= 360))
        case 'Winter':
          return (b > 0.7 || b < 0.3) && s > 0.4 && isCoolColor(h)
        default:
          return true
      }
    })
  }, [isCoolColor, isWarmColor])

  const generateHarmony = useCallback(() => {
    if (filteredColors.length === 0) return []

    const baseColor = filteredColors[Math.floor(Math.random() * filteredColors.length)]
    if (!baseColor || !baseColor.color1) return []
    const baseHue = baseColor.color1.h * 360

    const pick = (n, predicate) => {
      const candidates = predicate ? filteredColors.filter(predicate) : filteredColors
      const shuffled = candidates.sort(() => Math.random() - 0.5)
      return shuffled.slice(0, n)
    }

    let harmony = [baseColor]

    switch (harmonyMode) {
      case 'JDM Icons':
        harmony = pick(harmonySize, c => ['Honda', 'Toyota', 'Nissan', 'Mazda', 'Subaru'].includes(c.make))
        break
      case 'Euro Luxury':
        harmony = pick(harmonySize, c => ['Mercedes-Benz', 'BMW', 'Audi', 'Porsche'].includes(c.make))
        break
      case 'Supercar Squad':
        harmony = pick(harmonySize, c => ['Ferrari', 'Lamborghini', 'McLaren', 'Bugatti'].includes(c.make))
        break
      case 'American Muscle':
        harmony = pick(harmonySize, c => ['Ford', 'Chevrolet', 'Dodge'].includes(c.make))
        break
      case 'Forza Horizon':
        harmony = pick(harmonySize, c => c.color1.s > 0.5 && c.color1.b > 0.5)
        break
      case 'Motorsport Pro':
        harmony = pick(harmonySize, c => /racing|sport|gt|competition|coupe/i.test(c.colorName || ''))
        break
      case 'Off-Road':
        harmony = pick(harmonySize, c => /offroad|mud|earth|utility|truck/i.test(c.colorName || ''))
        break
      case 'Retro Wave':
        harmony = pick(harmonySize, c => {
          const h = c.color1.h * 360
          return (h >= 280 || h <= 20) && c.color1.s > 0.4 && c.color1.b > 0.6
        })
        break
      case 'Midnight':
        harmony = pick(harmonySize, c => c.color1.b < 0.35)
        break
      case 'Tropical':
        harmony = pick(harmonySize, c => {
          const h = c.color1.h * 360
          return (h >= 0 && h <= 60) || (h >= 160 && h <= 220) || (h >= 280 && h <= 340)
        })
        break
      case 'Monochromatic':
        harmony = filteredColors
          .filter(c => Math.abs(c.color1.h * 360 - baseHue) < 18)
          .sort((a, b) => a.color1.s - b.color1.s)
          .slice(0, harmonySize)
        if (harmony.length === 0) harmony = [baseColor]
        break
      case 'Complementary': {
        const compHue = (baseHue + 180) % 360
        const comps = filteredColors.filter(c => Math.abs(c.color1.h * 360 - compHue) < 22)
        harmony = [baseColor, ...pick(harmonySize - 1, () => comps[Math.floor(Math.random() * comps.length)] || baseColor)]
        break
      }
      case 'Triadic': {
        const t1 = (baseHue + 120) % 360
        const t2 = (baseHue + 240) % 360
        const triads = filteredColors.filter(c => {
          const h = c.color1.h * 360
          return Math.abs(h - t1) < 22 || Math.abs(h - t2) < 22
        })
        harmony = [baseColor, ...pick(harmonySize - 1, () => triads[Math.floor(Math.random() * triads.length)] || baseColor)]
        break
      }
      case 'Analogous':
        harmony = pick(harmonySize, c => {
          const diff = Math.min(Math.abs(c.color1.h * 360 - baseHue), 360 - Math.abs(c.color1.h * 360 - baseHue))
          return diff <= 28 && diff > 0
        })
        break
      case 'Split-Complementary':
      case 'Split-Comp': {
        const s1 = (baseHue + 150) % 360
        const s2 = (baseHue + 210) % 360
        const splits = filteredColors.filter(c => {
          const h = c.color1.h * 360
          return Math.abs(h - s1) < 28 || Math.abs(h - s2) < 28
        })
        harmony = [baseColor, ...pick(harmonySize - 1, () => splits[Math.floor(Math.random() * splits.length)] || baseColor)]
        break
      }
      case 'Tetradic': {
        const t1 = (baseHue + 90) % 360
        const t2 = (baseHue + 180) % 360
        const t3 = (baseHue + 270) % 360
        const tets = filteredColors.filter(c => {
          const h = c.color1.h * 360
          return Math.abs(h - t1) < 28 || Math.abs(h - t2) < 28 || Math.abs(h - t3) < 28
        })
        harmony = [baseColor, ...pick(harmonySize - 1, () => tets[Math.floor(Math.random() * tets.length)] || baseColor)]
        break
      }
      case 'Warm':
        harmony = pick(harmonySize, c => isWarmColor(c.color1.h * 360))
        break
      case 'Cool':
        harmony = pick(harmonySize, c => isCoolColor(c.color1.h * 360))
        break
      case 'High Sat':
      case 'High Saturation':
        harmony = pick(harmonySize, c => c.color1.s > 0.65)
        break
      case 'Pastel':
        harmony = pick(harmonySize, c => c.color1.s < 0.45 && c.color1.b > 0.7)
        break
      case 'Earth':
        harmony = pick(harmonySize, c => {
          const h = c.color1.h * 360
          return ((h >= 0 && h <= 50) || (h >= 80 && h <= 140) || (h >= 260 && h <= 300)) && c.color1.b < 0.6
        })
        break
      case 'Neon':
        harmony = pick(harmonySize, c => c.color1.s > 0.75 && c.color1.b > 0.75)
        break
      case 'Brand Harmony':
        harmony = filteredColors
          .filter(c => c.make === baseColor.make)
          .sort(() => Math.random() - 0.5)
          .slice(0, harmonySize)
        break
      default:
        harmony = filteredColors.sort(() => Math.random() - 0.5).slice(0, harmonySize)
    }

    return harmony.length > 0 ? harmony : [baseColor]
  }, [filteredColors, harmonyMode, harmonySize, getSeasonalColors, isWarmColor, isCoolColor])

  const spinRoulette = useCallback(() => {
    setIsSpinning(true)

    const duration = 1800
    const interval = 60
    const startTime = Date.now()

    const tick = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const currentCount = Math.max(2, Math.floor(progress * harmonySize) + (progress < 1 ? Math.floor(Math.random() * 3) : 0))
      const temp = generateHarmony()
      setCurrentHarmony(temp)

      if (progress < 1) {
        requestAnimationFrame(tick)
      } else {
        const finalResult = generateHarmony()
        setCurrentHarmony(finalResult)
        setAnimateResultKey(prev => prev + 1)
        onHarmonyGenerated(finalResult, harmonyMode)
        setIsSpinning(false)
      }
    }

    requestAnimationFrame(tick)
  }, [generateHarmony, onHarmonyGenerated, harmonyMode, harmonySize])

  return (
    <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
      <h3 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        🎰 Color Roulette Harmony
      </h3>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              className={`block text-xs font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
            >
              Harmony Mode
            </label>
            <select
              value={harmonyMode}
              onChange={e => setHarmonyMode(e.target.value)}
              className={`w-full p-2 text-sm rounded border ${
                isDarkMode
                  ? 'bg-slate-700 border-slate-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              {Object.entries(HARMONY_MODES).map(([mode, config]) => (
                <option key={mode} value={mode}>
                  {config.icon} {mode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              className={`block text-xs font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
            >
              Category
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className={`w-full p-2 text-sm rounded border ${
                isDarkMode
                ? 'bg-slate-700 border-slate-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              {Object.keys(CATEGORIES).map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            className={`block text-xs font-medium mb-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
          >
            Colors: {harmonySize}
          </label>
            <input
              type="range"
              min="2"
              max="12"
              value={harmonySize}
              onChange={e => setHarmonySize(Number(e.target.value))}
              aria-label={`Number of colors in harmony: ${harmonySize}`}
              className="w-full"
            />
        </div>

        <button
          onClick={spinRoulette}
          disabled={isSpinning || filteredColors.length === 0}
          className={`w-full py-3 px-4 rounded-lg font-bold transition-all duration-300 hover-lift hover-rainbow ${
            isSpinning
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
          } text-white disabled:opacity-50`}
        >
          {isSpinning ? '🎰 Spinning...' : '🎰 Spin Roulette'}
        </button>

        {currentHarmony.length > 0 && (
          <div key={animateResultKey} className="mt-6 animate-bounce-in">
            <h4
              className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}
            >
              Current Harmony ({currentHarmony.length} colors)
            </h4>

            <div className="grid grid-cols-4 gap-1 mb-2">
              {currentHarmony.map((color, index) => (
                <button
                  key={index}
                  onClick={e => {
                    e.preventDefault()
                    e.stopPropagation()
                    onColorSelect?.(color)
                  }}
                  className={`aspect-square rounded border-2 hover:border-blue-500 transition-colors cursor-pointer ${
                    index === 0 ? 'border-white' : 'border-gray-300'
                  }`}
                  style={{
                    background: hsbToHex(color.color1.h * 360, color.color1.s, color.color1.b),
                  }}
                  title={`${color.colorName} - ${color.make}`}
                />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-1 mb-4">
              {currentHarmony.map((color, index) => (
                <div key={index} className="text-center">
                  <div className="text-[10px] font-mono text-gray-400 truncate">
                    {color.colorName}
                  </div>
                  <div className="text-[9px] font-mono text-gray-500 truncate">
                    {formatHSBSubTick(color.color1).formatted}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setIsSaveModalOpen(true)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  isDarkMode
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                💾 Save as Palette
              </button>
            </div>
            
          </div>
        )}
      </div>

      <SaveGeneratedPaletteModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        preselectedColors={currentHarmony}
        sessionId={typeof window !== 'undefined' ? localStorage.getItem('forza-session-id') || 'anonymous' : 'anonymous'}
        onSuccess={() => {
          alert('Palette saved successfully!');
        }}
      />
    </div>
  )
}

export default ColorRouletteHarmony
