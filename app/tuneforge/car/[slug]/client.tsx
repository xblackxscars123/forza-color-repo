'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CarStatsRadarChart } from '../../../components/CarStatsRadarChart'
import { getCountryFlag, formatPrice } from '@/lib/utils/countryFlags'
import TokyoBackground from '@/components/backgrounds/TokyoBackground'
import { getSecureAssetUrl } from '@/lib/utils/assetProtection'
import { calcTune, mapTuneType } from '@/lib/utils/tune-engine'
import { useTheme } from '@/hooks/useTheme'

interface Car {
  year: string
  manufacturer: string
  model: string
  type: string
  price: number
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary'
  country: string
  stats: {
    speed: number
    handling: number
    acceleration: number
    launch: number
    braking: number
    offroad: number
  }
  pi: {
    class: 'D' | 'C' | 'B' | 'A' | 'S1' | 'S2' | 'X'
    value: number
  }
  fullName?: string
  drivetrain?: string
  weight?: number
  engine?: {
    displacement: number
    cylinders: number
    aspiration: string
    horsepower: number
  }
}

interface TuneData {
  [key: string]: number
}

function TuneSlider({ label, value, onChange, min, max, step = 0.1, unit = '', isDarkMode = true }: any) {
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium opacity-90">{label}</label>
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            value={value} 
            onChange={(e) => onChange(Number(e.target.value))} 
            step={step}
            className={`w-20 px-2 py-1 text-right text-sm rounded border ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'}`}
          />
          <span className="text-xs opacity-60 w-8">{unit}</span>
        </div>
      </div>
      <input 
        type="range" 
        min={min} max={max} step={step} 
        value={value} 
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-green-500"
      />
    </div>
  )
}

function AdvancedTuningControls({ tuneData, setTuneData, isDarkMode, drivetrain }: any) {
  const handleChange = (key: string, val: number) => {
    setTuneData((prev: any) => ({ ...prev, [key]: val }))
  }

  const sections = [
    {
      title: 'Tires',
      items: [
        { key: 'tire-pressure-front', label: 'Front Tire Pressure', min: 15, max: 55, step: 0.5, unit: 'PSI' },
        { key: 'tire-pressure-rear', label: 'Rear Tire Pressure', min: 15, max: 55, step: 0.5, unit: 'PSI' },
      ]
    },
    {
      title: 'Gearing',
      items: [
        { key: 'final-drive', label: 'Final Drive', min: 2.0, max: 6.0, step: 0.01, unit: '' },
        ...Array.from({ length: Object.keys(tuneData).filter(k => k.startsWith('gear-')).length || 6 }).map((_, i) => ({
          key: `gear-${i + 1}`, label: `Gear ${i + 1}`, min: 0.4, max: 6.0, step: 0.01, unit: ''
        }))
      ]
    },
    {
      title: 'Alignment',
      items: [
        { key: 'camber-front', label: 'Front Camber', min: -5.0, max: 0.0, step: 0.1, unit: '°' },
        { key: 'camber-rear', label: 'Rear Camber', min: -5.0, max: 0.0, step: 0.1, unit: '°' },
        { key: 'toe-front', label: 'Front Toe', min: -5.0, max: 5.0, step: 0.1, unit: '°' },
        { key: 'toe-rear', label: 'Rear Toe', min: -5.0, max: 5.0, step: 0.1, unit: '°' },
        { key: 'caster', label: 'Front Caster', min: 1.0, max: 7.0, step: 0.1, unit: '°' },
      ]
    },
    {
      title: 'Anti-roll Bars',
      items: [
        { key: 'anti-roll-bar-front', label: 'Front ARB', min: 1.0, max: 65.0, step: 0.1, unit: '' },
        { key: 'anti-roll-bar-rear', label: 'Rear ARB', min: 1.0, max: 65.0, step: 0.1, unit: '' },
      ]
    },
    {
      title: 'Springs',
      items: [
        { key: 'spring-rate-front', label: 'Front Springs', min: 50, max: 1500, step: 1.0, unit: 'lb/in' },
        { key: 'spring-rate-rear', label: 'Rear Springs', min: 50, max: 1500, step: 1.0, unit: 'lb/in' },
        { key: 'ride-height-front', label: 'Front Ride Height', min: 4.0, max: 30.0, step: 0.1, unit: 'cm' },
        { key: 'ride-height-rear', label: 'Rear Ride Height', min: 4.0, max: 30.0, step: 0.1, unit: 'cm' },
      ]
    },
    {
      title: 'Damping',
      items: [
        { key: 'damping-rebound-front', label: 'Front Rebound', min: 1.0, max: 20.0, step: 0.1, unit: '' },
        { key: 'damping-rebound-rear', label: 'Rear Rebound', min: 1.0, max: 20.0, step: 0.1, unit: '' },
        { key: 'damping-bump-front', label: 'Front Bump', min: 1.0, max: 20.0, step: 0.1, unit: '' },
        { key: 'damping-bump-rear', label: 'Rear Bump', min: 1.0, max: 20.0, step: 0.1, unit: '' },
      ]
    },
    {
      title: 'Aerodynamics',
      items: [
        { key: 'aero-front', label: 'Front Downforce', min: 50, max: 1000, step: 1.0, unit: 'kg' },
        { key: 'aero-rear', label: 'Rear Downforce', min: 50, max: 1000, step: 1.0, unit: 'kg' },
      ]
    },
    {
      title: 'Brakes',
      items: [
        { key: 'brake-balance', label: 'Brake Balance', min: 0, max: 100, step: 1.0, unit: '%' },
        { key: 'brake-pressure', label: 'Brake Pressure', min: 0, max: 200, step: 1.0, unit: '%' },
      ]
    },
    {
      title: 'Differential',
      items: [
        ...(drivetrain === 'AWD' || drivetrain === 'FWD' ? [
          { key: 'differential-front-accel', label: 'Front Accel', min: 0, max: 100, step: 1.0, unit: '%' },
          { key: 'differential-front-decel', label: 'Front Decel', min: 0, max: 100, step: 1.0, unit: '%' },
        ] : []),
        ...(drivetrain === 'AWD' || drivetrain === 'RWD' ? [
          { key: 'differential-rear-accel', label: 'Rear Accel', min: 0, max: 100, step: 1.0, unit: '%' },
          { key: 'differential-rear-decel', label: 'Rear Decel', min: 0, max: 100, step: 1.0, unit: '%' },
        ] : []),
        ...(drivetrain === 'AWD' ? [
          { key: 'differential-center', label: 'Center Balance', min: 0, max: 100, step: 1.0, unit: '%' },
        ] : []),
      ]
    }
  ]

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
      {sections.map((section, idx) => (
        <div key={idx} className={`p-4 rounded-xl border ${isDarkMode ? 'border-gray-700 bg-gray-800/40' : 'border-gray-300 bg-gray-50'}`}>
          <h3 className="font-bold text-lg mb-4 text-green-500 border-b border-green-500/30 pb-2">{section.title}</h3>
          {section.items.map((item, i) => (
            <TuneSlider 
              key={i}
              label={item.label}
              value={tuneData[item.key] ?? item.min}
              min={item.min}
              max={item.max}
              step={item.step}
              unit={item.unit}
              onChange={(val: number) => handleChange(item.key, val)}
              isDarkMode={isDarkMode}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function TuneCalcClient({ car }: { car: Car }) {
  const router = useRouter()
  const { isDarkMode } = useTheme()
  const [activeTab, setActiveTab] = useState('quick')
  const [tuneData, setTuneData] = useState<TuneData>({})
  const [isCalculating, setIsCalculating] = useState(false)
  const [calculationError, setCalculationError] = useState<string | null>(null)

  // Input states
  const [tuneType, setTuneType] = useState('Grip/Race')
  const [drivingStyle, setDrivingStyle] = useState<'smooth' | 'balanced' | 'aggressive' | 'drift'>('balanced')
  const [weatherCondition, setWeatherCondition] = useState('dry')
  const [trackSurface, setTrackSurface] = useState('tarmac')
  const [handlingBalance, _setHandlingBalance] = useState(50) // 0-100 (Understeer to Oversteer)
  const [bumpStiffness, _setBumpStiffness] = useState(50) // 0-100
  const [springFrequency, _setSpringFrequency] = useState(2.2) // Hz
  const [gameVersion, setGameVersion] = useState<'FH5' | 'FH6'>('FH6')
  const [_rollStiffness, _setRollStiffness] = useState(50) // 0-100 
  const [carWeight, setCarWeight] = useState(car.weight || 1500)
  const [frontDistribution, setFrontDistribution] = useState(
    car.drivetrain === 'FWD' ? 62 : car.drivetrain === 'AWD' ? 55 : 52
  )
  const [_drivetrain, _setDrivetrain] = useState<'AWD' | 'RWD' | 'FWD'>('AWD')
  const [gearCount, _setGearCount] = useState(6)
  const [_hpOverride, _setHpOverride] = useState<number | null>(null)

  // AI states
  const [aiQuery, setAiQuery] = useState('')
  const [_aiResponse, setAiResponse] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiMessages, setAiMessages] = useState<{role: 'user'|'assistant'; content: string}[]>([])

  // Community tune submission states
  const [showTuneSubmit, setShowTuneSubmit] = useState(false)
  const [submitTuneName, setSubmitTuneName] = useState('')
  const [submitTuner, setSubmitTuner] = useState('')
  const [submitCode, setSubmitCode] = useState('')
  const [submitDiscipline, setSubmitDiscipline] = useState('Road Racing')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const calculateTune = () => {
    setIsCalculating(true)
    setCalculationError(null)

    setTimeout(() => {
      try {
        const state = {
          tuneId: mapTuneType(tuneType),
          driveType: car.drivetrain || 'RWD',
          surface: weatherCondition === 'snow' ? 'Snow' : weatherCondition === 'wet' ? 'Rain' : 'Road',
          inputDevice: 'controller',
          weight: carWeight,
          weightDist: frontDistribution,
          redlineRpm: 7000,
          peakTorqueRpm: 5000,
          maxTorque: car.engine?.horsepower ? Math.round(car.engine.horsepower * 0.7) : 400,
          topspeed: 250,
          gears: gearCount,
          tireWF: '275/35R19',
          tireWR: '275/35R19',
          compound: 'Sport',
          hasAero: true,
          aeroF: 150,
          aeroR: 150,
          dragCd: 0.3,
          pi: car.pi?.value || 700,
          carClass: car.pi?.class || 'A',
          units: { weight: 'kg', pressure: 'psi', speed: 'kmh', springs: 'lb/in' },
          feelBalance: 50,
          feelAggression: drivingStyle === 'aggressive' ? 75 : drivingStyle === 'smooth' ? 35 : 50,
          stockFd: 3.5,
          stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
          includeGearing: true,
          dragDist: 'quarter',
        }

        const pages = calcTune(state)
        const flat: Record<string, number> = {}
        const slotMap: Array<[RegExp, string]> = [
          [/front pressure/i, 'tire-pressure-front'],
          [/rear pressure/i, 'tire-pressure-rear'],
          [/front camber/i, 'camber-front'],
          [/rear camber/i, 'camber-rear'],
          [/front toe/i, 'toe-front'],
          [/rear toe/i, 'toe-rear'],
          [/caster/i, 'caster'],
          [/front spring/i, 'spring-rate-front'],
          [/rear spring/i, 'spring-rate-rear'],
          [/front ride height/i, 'ride-height-front'],
          [/rear ride height/i, 'ride-height-rear'],
          [/front arb/i, 'anti-roll-bar-front'],
          [/rear arb/i, 'anti-roll-bar-rear'],
          [/front rebound/i, 'damping-rebound-front'],
          [/rear rebound/i, 'damping-rebound-rear'],
          [/front bump/i, 'damping-bump-front'],
          [/rear bump/i, 'damping-bump-rear'],
          [/front accel/i, 'differential-front-accel'],
          [/front decel/i, 'differential-front-decel'],
          [/rear accel/i, 'differential-rear-accel'],
          [/rear decel/i, 'differential-rear-decel'],
          [/center balance/i, 'differential-center'],
          [/final drive/i, 'final-drive'],
          [/front downforce/i, 'aero-front'],
          [/rear downforce/i, 'aero-rear'],
          [/brake balance/i, 'brake-balance'],
          [/brake pressure/i, 'brake-pressure'],
        ]
        const extractNum = (v: unknown): number | null => {
          if (typeof v === 'number') return v
          if (typeof v !== 'string') return null
          const m = v.match(/-?\d+\.?\d*/)
          return m ? parseFloat(m[0]) : null
        }
        const gearIdx: number[] = []
        for (const page of Object.values(pages)) {
          if (!page || !Array.isArray((page as any).values)) continue
          for (const row of (page as any).values) {
            const num = extractNum(row.value)
            if (num === null) continue
            let matched = false
            for (const [re, slot] of slotMap) {
              if (re.test(row.key)) {
                if (slot === 'final-drive') { flat[slot] = num; matched = true; break }
                flat[slot] = num
                matched = true
                break
              }
            }
            if (!matched && /^\d+(?:st|nd|rd|th) gear$/i.test(row.key)) {
              gearIdx.push(num)
            }
          }
        }
        gearIdx.forEach((v, i) => { flat[`gear-${i + 1}`] = v })
        setTuneData(flat)
      } catch (error) {
        console.error('Calculate Tune error:', error)
        setCalculationError(error instanceof Error ? error.message : 'Failed to calculate tune')
      } finally {
        setIsCalculating(false)
      }
    }, 500)
  }

  const handleAiQuery = async () => {
    if (!aiQuery.trim()) return

    setAiLoading(true)
    setAiMessages(prev => [...prev, { role: 'user', content: aiQuery }])
    setAiQuery('')

    try {
      const res = await fetch('/api/tuneforge/ai-tune', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userGoal: aiQuery,
          carInfo: `${car.year} ${car.manufacturer} ${car.model}`,
          drivetrain: car.drivetrain,
          weight: car.weight,
          power: car.engine?.horsepower,
          piClass: car.pi.class,
          piValue: car.pi.value,
          currentTune: Object.keys(tuneData).length > 0 ? tuneData : undefined,
        }),
      })

      const data = await res.json()

      if (data.error) {
        setAiResponse(`Error: ${data.error}`)
      } else {
        setAiResponse(data.response)
        setAiMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      }
    } catch {
      setAiResponse('Failed to get AI response. Please try again.')
    } finally {
      setAiLoading(false)
    }
  }

  const _applyAiAdjustment = (adjustments: Record<string, number>) => {
    setTuneData(prev => ({ ...prev, ...adjustments }))
  }

  const submitCommunityTune = async () => {
    if (!submitTuneName.trim()) return
    if (Object.keys(tuneData).length === 0) {
      alert('Please calculate a tune before submitting')
      return
    }
    if (submitCode && submitCode.length !== 9) {
      alert('Share code must be exactly 9 digits')
      return
    }

    setIsSubmitting(true)
    const id = `ct-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`
    const payload = {
      id,
      car_make: car.manufacturer,
      car_model: car.model,
      tune_name: submitTuneName.trim(),
      tuner_name: submitTuner.trim() || 'Anonymous',
      share_code: submitCode.trim() || null,
      discipline: submitDiscipline,
      pi_class: car.pi?.class ?? null,
      pi_value: car.pi?.value ?? null,
      tune_data: JSON.stringify(tuneData),
    }
    try {
      const res = await fetch('/api/tuneforge/community-tunes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        setShowTuneSubmit(false)
        setSubmitCode('')
        setSubmitTuner('')
        setSubmitTuneName('')
        setSubmitDiscipline('Road Racing')
        alert('Tune submitted to community database successfully!')
      } else {
        alert(`Failed to submit tune: ${data.error || 'Unknown error'}`)
      }
    } catch {
      alert('Failed to submit tune: Network error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      <TokyoBackground isDarkMode={isDarkMode} getSecureAssetUrl={getSecureAssetUrl} />
      <div className={`relative z-10 min-h-screen p-4 md:p-8 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <button
            onClick={() => router.push('/tuneforge')}
            className="mb-4 px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 transition-colors"
          >
            ← Back to Car List
          </button>

          <div className={`p-6 rounded-lg backdrop-blur-sm ${isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'}`}>
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">
                  {getCountryFlag(car.country)} {car.year} {car.manufacturer} {car.model}
                </h1>
                <div className="flex flex-wrap gap-3 text-sm opacity-80">
                  <span>{car.type}</span>
                  <span>{getCountryFlag(car.country)} {car.country}</span>
                  <span>{formatPrice(car.price)}</span>
                  <span>PI: {car.pi.class} {car.pi.value}</span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    car.rarity === 'Legendary' ? 'bg-yellow-500 text-black' :
                    car.rarity === 'Epic' ? 'bg-purple-500 text-white' :
                    car.rarity === 'Rare' ? 'bg-blue-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>
                    {car.rarity}
                  </span>
                </div>
              </div>

              {car.stats ? (
                <>
                  <div className="w-48 h-48">
                    <CarStatsRadarChart stats={car.stats} size={192} isDarkMode={isDarkMode} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                    <div>SPD: {car.stats.speed.toFixed(1)}</div>
                    <div>HAN: {car.stats.handling.toFixed(1)}</div>
                    <div>ACC: {car.stats.acceleration.toFixed(1)}</div>
                    <div>LAU: {car.stats.launch.toFixed(1)}</div>
                    <div>BRA: {car.stats.braking.toFixed(1)}</div>
                    <div>OFF: {car.stats.offroad.toFixed(1)}</div>
                  </div>
                </>
              ) : (
                <div className="text-gray-500">Stats not available for this car</div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {[
              { id: 'quick', label: '⚡ Quick Tune' },
              { id: 'advanced', label: '🔧 Advanced' },
              { id: 'ai', label: '🤖 AI Advisor' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bamboo-button text-white'
                    : isDarkMode
                    ? 'bg-gray-700 hover:bg-gray-600'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Tune Tab */}
          {activeTab === 'quick' && (
            <div className={`p-6 rounded-lg backdrop-blur-sm ${isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'}`}>
              <h2 className="text-2xl font-bold mb-6">Quick Tune Calculator</h2>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="game-version" className="block mb-2 font-medium">Game Version</label>
                  <select
                    id="game-version"
                    value={gameVersion}
                    onChange={(e) => setGameVersion(e.target.value as 'FH5' | 'FH6')}
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  >
                    <option value="FH5">Forza Horizon 5</option>
                    <option value="FH6">Forza Horizon 6</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tune-type" className="block mb-2 font-medium">Tune Type</label>
                  <select
                    id="tune-type"
                    value={tuneType}
                    onChange={(e) => setTuneType(e.target.value)}
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  >
                    <option value="Grip/Race">Grip/Race</option>
                    <option value="Drift">Drift</option>
                    <option value="Rally">Rally</option>
                    <option value="Drag Racing">Drag Racing</option>
                    <option value="Off-road">Off-road</option>
                    <option value="Cross-country">Cross-country</option>
                    <option value="Snow / Ice">Snow / Ice</option>
                    <option value="Buggy / Truck">Buggy / Truck</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="driving-style" className="block mb-2 font-medium">Driving Style</label>
                  <select
                    id="driving-style"
                    value={drivingStyle}
                    onChange={(e) => setDrivingStyle(e.target.value as any)}
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  >
                    <option value="smooth">Smooth</option>
                    <option value="balanced">Balanced</option>
                    <option value="aggressive">Aggressive</option>
                    <option value="drift">Drift</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="weather" className="block mb-2 font-medium">Weather</label>
                  <select
                    id="weather"
                    value={weatherCondition}
                    onChange={(e) => setWeatherCondition(e.target.value)}
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  >
                    <option value="dry">Dry</option>
                    <option value="wet">Wet</option>
                    <option value="snow">Snow</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="surface" className="block mb-2 font-medium">Surface</label>
                  <select
                    id="surface"
                    value={trackSurface}
                    onChange={(e) => setTrackSurface(e.target.value)}
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  >
                    <option value="tarmac">Tarmac</option>
                    <option value="dirt">Dirt</option>
                    <option value="grass">Grass</option>
                    <option value="sand">Sand</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="car-weight" className="block mb-2 font-medium">Car Weight (kg)</label>
                  <input
                    id="car-weight"
                    type="number"
                    value={carWeight}
                    onChange={(e) => setCarWeight(Number(e.target.value))}
                    placeholder="Enter car weight in kg"
                    aria-label="Car weight in kilograms"
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  />
                </div>

                <div>
                  <label htmlFor="front-distribution" className="block mb-2 font-medium">Front Weight Distribution (%)</label>
                  <input
                    id="front-distribution"
                    type="number"
                    value={frontDistribution}
                    onChange={(e) => setFrontDistribution(Number(e.target.value))}
                    placeholder="Enter front weight distribution percentage"
                    aria-label="Front weight distribution percentage"
                    className={`w-full p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  />
                </div>
              </div>

              <button
                onClick={calculateTune}
                disabled={isCalculating}
                className="w-full py-3 rounded bamboo-button text-white font-bold text-lg disabled:opacity-50"
              >
                {isCalculating ? 'Calculating...' : 'Calculate Tune'}
              </button>

              {calculationError && (
                <div className="mt-4 p-4 rounded border border-red-500/30 bg-red-500/10 text-red-400">
                  <p className="font-semibold">Calculation Error</p>
                  <p className="text-sm">{calculationError}</p>
                </div>
              )}

              {Object.keys(tuneData).length > 0 && (
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">📋 Your Tune Results</h3>
                    <button
                      onClick={() => setShowTuneSubmit(s => !s)}
                      className="text-sm bamboo-button-ghost px-3 py-1 rounded"
                    >
                      {showTuneSubmit ? 'Cancel' : '+ Migrate to Community Database'}
                    </button>
                  </div>
                  {showTuneSubmit && (
                    <div className={`mb-4 p-4 rounded border ${isDarkMode ? 'bamboo-surface-dark border-yellow-600/30' : 'bamboo-surface border-yellow-500/30'}`}>
                      <h4 className="text-sm font-bold text-yellow-400 mb-3">Submit Tune to Community Database</h4>
                      <div className="space-y-2">
                        <input
                          placeholder="Tune name *"
                          aria-label="Tune name"
                          value={submitTuneName}
                          onChange={e => setSubmitTuneName(e.target.value)}
                          className="w-full text-sm bamboo-input rounded px-2 py-1"
                        />
                        <input
                          placeholder="Your name (optional)"
                          aria-label="Your name"
                          value={submitTuner}
                          onChange={e => setSubmitTuner(e.target.value)}
                          className="w-full text-sm bamboo-input rounded px-2 py-1"
                        />
                        <input
                          placeholder="Share code (9 digits, optional)"
                          aria-label="Share code"
                          value={submitCode}
                          onChange={e => setSubmitCode(e.target.value.replace(/\D/g, '').slice(0, 9))}
                          className="w-full text-sm bamboo-input rounded px-2 py-1"
                          maxLength={9}
                        />
                        {submitCode && submitCode.length !== 9 && (
                          <p className="text-xs text-yellow-400">Share code must be exactly 9 digits</p>
                        )}
                        <label htmlFor="discipline" className="sr-only">Discipline</label>
                        <select
                          id="discipline"
                          value={submitDiscipline}
                          onChange={e => setSubmitDiscipline(e.target.value)}
                          className="w-full text-sm bamboo-input rounded px-2 py-1"
                        >
                          {['Road Racing','Dirt Racing','Cross Country','Drag Racing','Street Racing','Drift','Rally'].map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        <button
                          onClick={submitCommunityTune}
                          disabled={!submitTuneName.trim() || isSubmitting}
                          className="w-full text-sm bamboo-button rounded px-2 py-1 disabled:opacity-40"
                        >
                          {isSubmitting ? 'Submitting...' : 'Submit tune'}
                        </button>
                      </div>
                    </div>
                  )}
                  <div className={`p-4 rounded ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">Tires</h4>
                        <p>Front Pressure: {tuneData['tire-pressure-front'] ?? 28} PSI</p>
                        <p>Rear Pressure: {tuneData['tire-pressure-rear'] ?? 27} PSI</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Alignment</h4>
                        <p>Front Camber: {tuneData['camber-front'] ?? -2.0}°</p>
                        <p>Rear Camber: {tuneData['camber-rear'] ?? -1.5}°</p>
                        <p>Front Toe: {tuneData['toe-front'] ?? 0.0}°</p>
                        <p>Rear Toe: {tuneData['toe-rear'] ?? 0.1}°</p>
                        <p>Caster: {tuneData.caster ?? 5.5}°</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Suspension</h4>
                        <p>Front Springs: {tuneData['spring-rate-front'] ?? 150} lb/in</p>
                        <p>Rear Springs: {tuneData['spring-rate-rear'] ?? 130} lb/in</p>
                        <p>Front ARB: {tuneData['anti-roll-bar-front'] ?? 25}</p>
                        <p>Rear ARB: {tuneData['anti-roll-bar-rear'] ?? 25}</p>
                        <p>Front Ride Height: {tuneData['ride-height-front'] ?? 6.5} cm</p>
                        <p>Rear Ride Height: {tuneData['ride-height-rear'] ?? 7.0} cm</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Damping</h4>
                        <p>Front Rebound: {tuneData['damping-rebound-front'] ?? 10}</p>
                        <p>Rear Rebound: {tuneData['damping-rebound-rear'] ?? 10}</p>
                        <p>Front Bump: {tuneData['damping-bump-front'] ?? 7}</p>
                        <p>Rear Bump: {tuneData['damping-bump-rear'] ?? 7}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Differential</h4>
                        {tuneData['differential-rear-accel'] !== undefined && <p>Rear Accel: {tuneData['differential-rear-accel']}%</p>}
                        {tuneData['differential-rear-decel'] !== undefined && <p>Rear Decel: {tuneData['differential-rear-decel']}%</p>}
                        {tuneData['differential-front-accel'] !== undefined && <p>Front Accel: {tuneData['differential-front-accel']}%</p>}
                        {tuneData['differential-front-decel'] !== undefined && <p>Front Decel: {tuneData['differential-front-decel']}%</p>}
                        {tuneData['differential-center'] !== undefined && <p>Center: {tuneData['differential-center']}%</p>}
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Brakes</h4>
                        <p>Balance: {tuneData['brake-balance'] ?? 48}%</p>
                        <p>Pressure: {tuneData['brake-pressure'] ?? 100}%</p>
                      </div>
                      {tuneData['aero-front'] !== undefined && (
                        <div>
                          <h4 className="font-semibold mb-2">Aerodynamics</h4>
                          <p>Front Downforce: {tuneData['aero-front']} kg</p>
                          <p>Rear Downforce: {tuneData['aero-rear']} kg</p>
                        </div>
                      )}
                      {(tuneData['final-drive'] || tuneData['gear-1']) && (
                        <div>
                          <h4 className="font-semibold mb-2">Gearing</h4>
                          <p>Final Drive: {tuneData['final-drive']?.toFixed(2) ?? 'N/A'}</p>
                          {Object.keys(tuneData)
                            .filter(k => k.startsWith('gear-'))
                            .sort((a, b) => parseInt(a.replace('gear-', '')) - parseInt(b.replace('gear-', '')))
                            .map(k => (
                              <p key={k}>Gear {k.replace('gear-', '')}: {tuneData[k]?.toFixed(2)}</p>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI Advisor Tab */}
          {activeTab === 'ai' && (
            <div className={`p-6 rounded-lg backdrop-blur-sm ${isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'}`}>
              <h2 className="text-2xl font-bold mb-6">AI Tuning Advisor</h2>

              <div className="mb-6">
                <label className="block mb-2 font-medium">Ask for tuning advice:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !aiLoading && handleAiQuery()}
                    placeholder={`e.g., "I want to drift my ${car.manufacturer} ${car.model}" or "Give me a track setup for circuit racing"`}
                    aria-label="Ask AI for tuning advice"
                    className={`flex-1 p-3 rounded ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'} border`}
                  />
                  <button
                    onClick={handleAiQuery}
                    disabled={aiLoading || !aiQuery.trim()}
                    className="px-6 py-3 rounded bamboo-button text-white disabled:opacity-50"
                  >
                    {aiLoading ? 'Asking...' : 'Ask AI'}
                  </button>
                </div>
              </div>

              {aiMessages.length > 0 && (
                <div className={`p-4 rounded ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} max-h-96 overflow-y-auto`}>
                  {aiMessages.map((msg, idx) => (
                    <div key={idx} className={`mb-4 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block p-3 rounded-lg max-w-[80%] ${
                        msg.role === 'user'
                          ? 'bamboo-button text-white'
                          : isDarkMode
                          ? 'bg-gray-700'
                          : 'bg-gray-200'
                      }`}>
                        <div className="font-semibold mb-1">{msg.role === 'user' ? 'You' : 'AI Advisor'}</div>
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Advanced Tab */}
          {activeTab === 'advanced' && (
            <div className={`p-6 rounded-lg backdrop-blur-sm ${isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Advanced Tuning</h2>
                <button
                  onClick={calculateTune}
                  disabled={isCalculating}
                  className="px-4 py-2 rounded bamboo-button text-white font-bold disabled:opacity-50"
                >
                  {isCalculating ? 'Calculating...' : 'Recalculate Base Tune'}
                </button>
              </div>

              {Object.keys(tuneData).length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="text-4xl mb-4">🔧</div>
                  <h3 className="text-xl font-bold mb-2">No Base Tune Found</h3>
                  <p className="opacity-70 mb-6 max-w-md mx-auto">
                    Please calculate a base tune first using the Quick Tune tab to unlock advanced slider overrides. We use the base tune to establish correct spring rates and balance metrics for this specific car.
                  </p>
                  <button
                    onClick={() => setActiveTab('quick')}
                    className="px-6 py-2 rounded bamboo-button text-white font-medium"
                  >
                    Go to Quick Tune
                  </button>
                </div>
              ) : (
                <div className="animate-fade-in">
                  <p className="mb-6 opacity-80 text-sm">
                    Fine-tune your setup manually. These sliders directly modify your active tune data. Any changes made here will be saved if you submit your tune to the Community Database.
                  </p>
                  <AdvancedTuningControls 
                    tuneData={tuneData} 
                    setTuneData={setTuneData} 
                    isDarkMode={isDarkMode} 
                    drivetrain={car.drivetrain} 
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
