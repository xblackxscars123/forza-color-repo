'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Paintbrush,
  Sliders,
  Sparkles,
  Terminal,
  ChevronRight,
  ChevronDown,
  Info,
  Wrench,
  Camera,
  Activity,
  AlertCircle,
  Undo2,
  CheckCircle2
} from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

type TabType = 'paint' | 'tuning' | 'diagnostics' | 'cli'

interface DiagnosticSymptom {
  id: string
  title: string
  category: 'Understeer' | 'Oversteer'
  phase: 'Entry' | 'Mid' | 'Exit'
  description: string
  solutions: {
    action: string
    reason: string
    isPrimary: boolean
  }[]
}

const DIAGNOSTIC_SYMPTOMS: DiagnosticSymptom[] = [
  {
    id: 'entry-understeer',
    title: 'Corner Entry Understeer',
    category: 'Understeer',
    phase: 'Entry',
    description: 'The car resists turning in and plow straight ahead as soon as you steer into the corner.',
    solutions: [
      { action: 'Lower Diff Decel Lock (RWD/AWD)', reason: 'Allows the wheels to turn at different speeds under engine braking, aiding turn-in.', isPrimary: true },
      { action: 'Soften Front Anti-Roll Bars (ARBs)', reason: 'Allows more body roll in the front, increasing compliance and grip.', isPrimary: true },
      { action: 'Increase Front Downforce', reason: 'Adds aerodynamic grip to push the front tires into the road at speed.', isPrimary: false },
      { action: 'Add 0.1° Front Toe-Out', reason: 'Aids steering response and makes initial turn-in more aggressive.', isPrimary: false },
      { action: 'Decrease Front Rebound / Increase Front Bump', reason: 'Keeps front tires pinned to the ground during weight transfer.', isPrimary: false }
    ]
  },
  {
    id: 'mid-understeer',
    title: 'Corner Mid Understeer',
    category: 'Understeer',
    phase: 'Mid',
    description: 'The car washes wide at steady throttle in the middle of a corner.',
    solutions: [
      { action: 'Stiffen Rear Anti-Roll Bars (ARBs)', reason: 'Balances chassis stiffness, reducing rear grip relative to front.', isPrimary: true },
      { action: 'Soften Front Springs / Stiffen Rear Springs', reason: 'Encourages weight to stay on the front tires or loads the rear outside tire.', isPrimary: true },
      { action: 'Increase Front Downforce', reason: 'Ensures the nose doesn\'t wash out in high-speed long sweeping turns.', isPrimary: false },
      { action: 'Decrease Rear Toe-In / Add Front Toe-Out', reason: 'Increases steering rate and allows the rear to slip slightly.', isPrimary: false }
    ]
  },
  {
    id: 'exit-understeer',
    title: 'Corner Exit Understeer',
    category: 'Understeer',
    phase: 'Exit',
    description: 'The front of the car washes wide when you apply throttle to accelerate out of a bend.',
    solutions: [
      { action: 'Lower Diff Accel Lock', reason: 'Reduces the tendency of the drive wheels to push the car in a straight line.', isPrimary: true },
      { action: 'Stiffen Rear Springs or Rear ARBs', reason: 'Reduces rear squat and keeps the nose from lifting too much.', isPrimary: true },
      { action: 'Soften Front Springs or Front ARBs', reason: 'Helps the front tires maintain mechanical contact under acceleration.', isPrimary: false },
      { action: 'Increase Rear Downforce', reason: 'Only if the rear is sliding; otherwise, increase front downforce.', isPrimary: false }
    ]
  },
  {
    id: 'entry-oversteer',
    title: 'Corner Entry Oversteer',
    category: 'Oversteer',
    phase: 'Entry',
    description: 'The rear end slides out immediately when braking or turning into the corner.',
    solutions: [
      { action: 'Increase Diff Decel Lock (RWD/AWD)', reason: 'Stabilizes the rear wheels under engine braking / deceleration.', isPrimary: true },
      { action: 'Stiffen Front Springs / Front ARBs', reason: 'Slows down front-end dive and stabilizes weight transfer.', isPrimary: true },
      { action: 'Lower Rear Springs / Rear ARBs', reason: 'Keeps more compliance and mechanical grip on the rear axles.', isPrimary: false },
      { action: 'Add 0.1° to 0.2° Rear Toe-In', reason: 'Helps track the rear wheels straight and prevents sudden rotation.', isPrimary: false }
    ]
  },
  {
    id: 'mid-oversteer',
    title: 'Corner Mid Oversteer',
    category: 'Oversteer',
    phase: 'Mid',
    description: 'The rear slides out mid-corner at neutral throttle (coasting or light holding).',
    solutions: [
      { action: 'Soften Rear Anti-Roll Bars (ARBs)', reason: 'Allows the rear body to roll slightly, finding more mechanical grip.', isPrimary: true },
      { action: 'Stiffen Front ARBs / Front Springs', reason: 'Resists body roll at the front, transferring slip angle forward.', isPrimary: true },
      { action: 'Soften Rear Springs', reason: 'Ensures the rear tires aren\'t overloaded by chassis stiffness.', isPrimary: false },
      { action: 'Add Rear Toe-In', reason: 'Maintains rear-end tracking and stability.', isPrimary: false }
    ]
  },
  {
    id: 'exit-oversteer',
    title: 'Corner Exit Oversteer',
    category: 'Oversteer',
    phase: 'Exit',
    description: 'The rear wheels spin and step out as soon as you step on the gas out of a corner.',
    solutions: [
      { action: 'Increase Diff Accel Lock (or decrease if breaking traction)', reason: 'If breaking traction on both tires: Lower Accel. If inside wheel spins: Raise Accel.', isPrimary: true },
      { action: 'Soften Rear Springs / Rear ARBs', reason: 'Increases squat and mechanical grip on the rear tires under throttle.', isPrimary: true },
      { action: 'Stiffen Front Springs / Front ARBs', reason: 'Prevents excessive rearward weight transfer that can unweight the front.', isPrimary: false },
      { action: 'Increase Rear Downforce / Lower Rear Tire PSI', reason: 'Adds high-speed downforce and increases rear contact patch.', isPrimary: false }
    ]
  }
]

export default function HowToUsePage() {
  const { isDarkMode } = useTheme()
  const [activeTab, setActiveTab] = useState<TabType>('paint')
  const [activeSymptom, setActiveSymptom] = useState<string>('entry-understeer')
  const [unlockedState, setUnlockedState] = useState<boolean>(false)

  const surface = isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
  const textPrimary = isDarkMode ? 'text-white' : 'text-gray-900'
  const textSecondary = isDarkMode ? 'text-slate-300' : 'text-gray-600'
  const borderCol = isDarkMode ? 'border-gray-800' : 'border-gray-200'

  const selectedSymptom = DIAGNOSTIC_SYMPTOMS.find(s => s.id === activeSymptom) || DIAGNOSTIC_SYMPTOMS[0]

  return (
    <div className={`relative min-h-screen ${textPrimary} overflow-hidden font-sans`}>
      {/* Dynamic radial gradient for premium dark neon aesthetic */}
      <div className="absolute inset-0 bg-[#060813] z-0" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#38BDF8]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#A855F7]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bamboo-button-ghost rounded-lg transition-all hover:translate-x-[-2px] text-sm font-medium"
          >
            ← Back to Database
          </Link>
          <div className="text-xs text-slate-400 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
            Forza Horizon 5 Engine Calibrated
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight bg-gradient-to-r from-[#38BDF8] via-cyan-400 to-[#A855F7] text-transparent bg-clip-text font-heading">
            📖 Master Paint & Tuning Guide
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
            Optimize your vehicle aesthetics with PBR color calibration and dial in your chassis dynamics using physical telemetric diagnostics.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap md:flex-nowrap gap-2 justify-center mb-8 bg-black/45 p-1.5 rounded-xl border border-white/5 backdrop-blur-md">
          <button
            onClick={() => setActiveTab('paint')}
            className={`flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
              activeTab === 'paint'
                ? 'bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] text-white shadow-lg shadow-[#38BDF8]/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Paintbrush size={16} />
            Paint & Materials
          </button>
          <button
            onClick={() => setActiveTab('tuning')}
            className={`flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
              activeTab === 'tuning'
                ? 'bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] text-white shadow-lg shadow-[#38BDF8]/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders size={16} />
            Chassis Tuning
          </button>
          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
              activeTab === 'diagnostics'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#8B5CF6] text-white shadow-lg shadow-[#A855F7]/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity size={16} />
            Diagnostics Tool
          </button>
          <button
            onClick={() => setActiveTab('cli')}
            className={`flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
              activeTab === 'cli'
                ? 'bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Terminal size={16} />
            CLI Tools & Math
          </button>
        </div>

        {/* Tab Contents */}
        <div className={`rounded-2xl p-6 md:p-8 border border-white/5 backdrop-blur-xl bg-slate-900/40 relative shadow-2xl overflow-hidden`}>
          <AnimatePresence mode="wait">
            {activeTab === 'paint' && (
              <motion.div
                key="paint"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent flex items-center gap-2 font-heading">
                    <Sparkles size={22} className="text-[#38BDF8]" /> Color Spaces & Physical Properties
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                    Forza Horizon 5 rendering relies on the **HSB (Hue, Saturation, Brightness)** system. Unlike HSL, where 100% lightness forces pure white, HSB Brightness dictates the amount of raw illumination. A saturation of 100% and brightness of 100% outputs a fully saturated paint albedo, matching physical multi-stage clearcoats.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Two-Tone Card */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 hover:border-[#38BDF8]/40 transition-all duration-300">
                    <h3 className="text-lg font-semibold mb-2 text-[#38BDF8] flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-purple-500 to-yellow-500" />
                      Two-Tone Polished & Pearlescent
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                      Simulate flake scattering and color shift (flop index) by setting independent Base (Shadow) and Highlight (Direct light) layers.
                    </p>
                    <div className="bg-black/35 p-3 rounded-lg text-xs font-mono space-y-2 text-slate-300">
                      <div>
                        <strong className="text-white">Nissan Midnight Purple III</strong>
                        <div className="mt-1 pl-2 border-l border-white/10">
                          Base (X): H: 0.65 | S: 1.00 | B: 0.25 <br />
                          Highlight (Y): H: 0.08 | S: 0.90 | B: 0.60
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Metal Flake Card */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 hover:border-[#38BDF8]/40 transition-all duration-300">
                    <h3 className="text-lg font-semibold mb-2 text-[#38BDF8] flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                      Metal Flake & Candy Red
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                      Suspends glittering metal chips in clear coat. Match base and flake hue, but keep the base extremely dark to create absolute depth.
                    </p>
                    <div className="bg-black/35 p-3 rounded-lg text-xs font-mono space-y-2 text-slate-300">
                      <div>
                        <strong className="text-white">Deep Candy Apple Red</strong>
                        <div className="mt-1 pl-2 border-l border-white/10">
                          Base (X): H: 0.00 | S: 1.00 | B: 0.20 (Maroon) <br />
                          Flake (Y): H: 0.00 | S: 1.00 | B: 1.00 (Vibrant)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Energy Conservation Warning */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5 flex items-start gap-4">
                  <AlertCircle className="text-amber-400 shrink-0 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-semibold text-amber-300 text-sm mb-1">PBR Energy Conservation Warning</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Avoid setting both saturation and brightness to 1.00 on both X and Y inputs of metallic coatings. Real metallic albedo absorbs downlight. If both are maxed, it destroys normal maps and results in a cartoonish plastic reflection.
                    </p>
                  </div>
                </div>

                {/* Lock Workaround Interaction */}
                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <Wrench size={18} className="text-[#38BDF8]" /> Unlocking Sliders on Carbon Fiber & Brushed Metals
                    </h3>
                    <button
                      onClick={() => setUnlockedState(!unlockedState)}
                      className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                        unlockedState ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {unlockedState ? '✓ Technique Unlocked' : 'Unlock Technique'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    Carbon Fiber, Damascus Steel, Aluminum, and Wood materials are usually locked to grayscale or default colors. You can force the HSB tinting sliders to become active by utilizing a quick UI caching sequence:
                  </p>

                  <div className="grid md:grid-cols-4 gap-4 text-xs font-medium">
                    <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                      <span className="text-sky-400 font-bold block mb-1">01. Apply</span>
                      Paint the surface in Carbon Fiber or the desired special material.
                    </div>
                    <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                      <span className="text-sky-400 font-bold block mb-1">02. Navigate</span>
                      Go back into the paint menu and hover over the "Previous Colors" tab.
                    </div>
                    <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                      <span className="text-sky-400 font-bold block mb-1">03. Shift Right</span>
                      Shift one color position to the right (the slot adjacent to your applied carbon color).
                    </div>
                    <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                      <span className="text-sky-400 font-bold block mb-1">04. Trigger Fine-Tune</span>
                      Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono">X</kbd>. The custom HSB sliders will now bind and colorize your carbon weave.
                    </div>
                  </div>
                </div>

                {/* Carbon Fiber Tint & Gold */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-black/20 p-5 rounded-xl border border-white/5">
                    <h4 className="font-semibold text-white text-sm mb-2">Exposed Tinted Carbon Fiber</h4>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      To create a deep McLaren or Pagani colored carbon chassis:
                    </p>
                    <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-300">
                      <li>Paint the vehicle with Carbon Fiber Special Color.</li>
                      <li>Go to standard Decal/Vinyl editor.</li>
                      <li>Apply a large square vinyl stretching over the entire panel.</li>
                      <li>Color the vinyl block with your desired tint (e.g. ruby red).</li>
                      <li>Decrease the **Vinyl Opacity to 15% - 30%** to reveal the carbon texture.</li>
                    </ol>
                  </div>

                  <div className="bg-black/20 p-5 rounded-xl border border-white/5">
                    <h4 className="font-semibold text-white text-sm mb-2">Simulating True Elemental Gold</h4>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      Real gold has specific, non-linear specularity. Calibrate the brass base with these values for a realistic luster:
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      <li>• **Material Type**: Polished Brass or Polished Steel</li>
                      <li>• **Hue (H)**: `0.11` to `0.14` (warm yellow-orange)</li>
                      <li>• **Saturation (S)**: `0.60` to `0.70` (prevent neon yellow)</li>
                      <li>• **Brightness (B)**: `0.60` to `0.85` (matches natural albedo absorption)</li>
                    </ul>
                  </div>
                </div>

                {/* Photo Recovery */}
                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                  <h3 className="text-lg font-semibold mb-3 text-white flex items-center gap-2">
                    <Camera size={18} className="text-[#38BDF8]" /> Lightroom Specular Highlight Recovery
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    FH5 photo mode outputs can blow out metallic highlights. Apply these corrections in Lightroom or Photoshop raw editor to preserve carbon patterns and flake sparkle:
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono text-center">
                    <div className="bg-black/35 p-3 rounded-lg">
                      <span className="text-[#38BDF8] block text-sm font-bold">-60 to -85</span>
                      Highlights
                    </div>
                    <div className="bg-black/35 p-3 rounded-lg">
                      <span className="text-[#38BDF8] block text-sm font-bold">+25 to +45</span>
                      Shadows
                    </div>
                    <div className="bg-black/35 p-3 rounded-lg">
                      <span className="text-[#38BDF8] block text-sm font-bold">+20 to +40</span>
                      Texture Detail
                    </div>
                    <div className="bg-black/35 p-3 rounded-lg">
                      <span className="text-[#38BDF8] block text-sm font-bold">-10 to -20</span>
                      Clarity (Anti-Grain)
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'tuning' && (
              <motion.div
                key="tuning"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <div>
                  <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent flex items-center gap-2 font-heading">
                    <Wrench size={22} className="text-[#38BDF8]" /> Chassis Dynamics & Physics Tuning
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                    Tuning governs how the vehicle transfers load under lateral, longitudinal, and braking forces. Adjusting components influences the mechanical grip of front vs. rear contacts during transition phases.
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {/* Anti-Roll Bars */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                    <h3 className="font-semibold text-white text-base mb-2">Anti-Roll Bars (ARBs)</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Connects left and right dampers. Controls mid-corner yaw behavior.
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-slate-300">
                      <li>• **Softer Front**: Darty entry, quick front bite.</li>
                      <li>• **Stiffer Rear**: Loose rear, induces oversteer.</li>
                      <li>• **AWD/FWD Base**: 25% Front, 50% Rear.</li>
                    </ul>
                  </div>

                  {/* Springs & Ride Height */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                    <h3 className="font-semibold text-white text-base mb-2">Springs & Height</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Holds the chassis. Low center of gravity increases roll resistance.
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-slate-300">
                      <li>• **Soft Springs**: High compliance, progressive loss.</li>
                      <li>• **Stiff Springs**: Instant reaction, snappy break.</li>
                      <li>• **Ride Height**: Keep 2 clicks above minimum.</li>
                    </ul>
                  </div>

                  {/* Damping */}
                  <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                    <h3 className="font-semibold text-white text-base mb-2">Shock Damping</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Controls spring frequency. Prevents body bobbing and oscillation.
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-slate-300">
                      <li>• **Rebound**: How fast the shock extends. Use stock.</li>
                      <li>• **Bump**: How fast the shock compresses.</li>
                      <li>• **Ratio**: Set Bump to 50% - 75% of Rebound.</li>
                    </ul>
                  </div>
                </div>

                {/* Gearing & Tires & Alignment */}
                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 space-y-6">
                  <h3 className="text-lg font-semibold text-white font-heading">Alignment & Alignment Tweaks</h3>
                  <div className="grid md:grid-cols-3 gap-6 text-xs">
                    <div>
                      <h4 className="font-bold text-[#38BDF8] mb-1">Camber</h4>
                      <p className="text-slate-400 leading-relaxed">
                        Compensates for body roll in corners. Set front negative camber to `-1.5°` to `-2.5°`, and rear to `-1.0°` to `-1.5°` to optimize tire temp distribution.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#38BDF8] mb-1">Toe</h4>
                      <p className="text-slate-400 leading-relaxed">
                        • **Front Toe-Out (0.1° to 0.2°)**: Unstabilizes steering center to give dramatic entry bite. <br />
                        • **Rear Toe-In (0.1° to 0.2°)**: Stabilizes RWD tail under hard acceleration.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#38BDF8] mb-1">Caster</h4>
                      <p className="text-slate-400 leading-relaxed">
                        Rotates the steering axis back. Higher values ($5.0^\circ - 6.5^\circ$) dynamically lean the outside wheel into corners (motorcycle style), adding camber on the fly.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 text-xs">
                  <div className="bg-black/20 p-5 rounded-xl border border-white/5">
                    <h4 className="font-semibold text-white mb-2">Differential Management</h4>
                    <ul className="space-y-2 text-slate-300">
                      <li>• **Acceleration Lock**: Stiffening (e.g. 75%) locks axles together under power, giving maximum exit speed, but pushes the car straight (exit understeer).</li>
                      <li>• **Deceleration Lock**: Higher settings stabilize the car under hard trail braking. Low settings allow quick entry turn-in.</li>
                    </ul>
                  </div>
                  <div className="bg-black/20 p-5 rounded-xl border border-white/5">
                    <h4 className="font-semibold text-white mb-2">Tire Pressures (PSI)</h4>
                    <p className="text-slate-400 leading-relaxed">
                      Keep track tires around **26 - 32 PSI**. Lower pressures increase the contact area and heat faster, giving progressive feedback. Higher pressures are responsive but slip away suddenly when threshold limit is reached.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'diagnostics' && (
              <motion.div
                key="diagnostics"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent flex items-center gap-2 font-heading">
                    <Activity size={22} className="text-[#A855F7]" /> Interactive Chassis Diagnostics Tool
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    Select a cornering handling issue below to get a prioritized step-by-step checklist of settings to tune.
                  </p>
                </div>

                {/* Symptom Selector Grid */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                  {DIAGNOSTIC_SYMPTOMS.map((symptom) => {
                    const isActive = activeSymptom === symptom.id
                    return (
                      <button
                        key={symptom.id}
                        onClick={() => setActiveSymptom(symptom.id)}
                        className={`p-3 rounded-lg border text-center transition-all duration-300 ${
                          isActive
                            ? 'bg-gradient-to-br from-[#A855F7]/20 to-indigo-500/10 border-[#A855F7] text-white shadow-md shadow-[#A855F7]/10'
                            : 'bg-white/[0.01] border-white/5 text-slate-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">
                          {symptom.phase}
                        </div>
                        <div className="text-xs font-semibold truncate mt-0.5">
                          {symptom.category}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Selected Issue Diagnostics Card */}
                <div className="bg-black/35 rounded-xl border border-white/10 p-6 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/5 pb-4">
                    <div>
                      <span className="text-[10px] font-bold bg-[#A855F7]/20 text-[#c89eff] px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {selectedSymptom.phase} Corner Phase
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1.5">{selectedSymptom.title}</h3>
                    </div>
                    <p className="text-xs text-[#A855F7] font-mono italic">
                      Type: {selectedSymptom.category}
                    </p>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed italic bg-white/5 p-3 rounded-lg border-l-2 border-[#A855F7]">
                    "{selectedSymptom.description}"
                  </p>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                      <CheckCircle2 size={16} className="text-[#A855F7]" /> Tuning Action Checklist (Prioritized)
                    </h4>

                    <div className="space-y-2">
                      {selectedSymptom.solutions.map((sol, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-lg border border-white/5 hover:border-white/10 transition-colors"
                        >
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5 ${
                            sol.isPrimary ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/20 text-slate-400'
                          }`}>
                            {sol.isPrimary ? 'Primary' : 'Secondary'}
                          </span>
                          <div>
                            <span className="text-xs font-bold text-white block">{sol.action}</span>
                            <span className="text-xs text-slate-400 mt-0.5 block">{sol.reason}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'cli' && (
              <motion.div
                key="cli"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-slate-300 to-slate-100 bg-clip-text text-transparent flex items-center gap-2 font-heading">
                    <Terminal size={22} className="text-slate-300" /> CLI Tool & Sub-Tick Math
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    Convert between normal colors (Hex/RGB) and the exact sub-tick sliders in Forza Horizon 5.
                  </p>
                </div>

                <div className="bg-black/35 rounded-xl border border-white/10 p-5 space-y-4">
                  <h3 className="font-bold text-sm text-white">Sub-Tick Interpolation Math</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The sliders in-game clip to intervals of `0.005` internally (200 unique states). The UI truncates this, resulting in twin ticks for a single hundredth coordinate.
                  </p>

                  <div className="bg-black/25 p-4 rounded-lg text-xs font-mono space-y-1.5 text-slate-300 border border-white/5">
                    <div>1. Integer Step: N = round(200 * Value)</div>
                    <div>2. UI Decimal: V_UI = floor(N / 2) / 100</div>
                    <div>3. Tick Parity: Tick = N % 2 === 0 ? "L" : "R"</div>
                  </div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-4">
                  <h3 className="font-bold text-sm text-white">CLI Script Commands</h3>
                  <p className="text-xs text-slate-400">
                    Run these commands in your console terminal inside the repository to perform quick color space translations.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <span className="text-xs font-semibold text-slate-300 block mb-1">Convert Hex/RGB to Forza Sliders:</span>
                      <div className="bg-black/45 p-3 rounded-lg text-xs font-mono text-emerald-400 flex items-center justify-between">
                        <span>node .agents/skills/forza-horizon-5-color-math/scripts/color-converter.js to-forza "#46523C"</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-300 block mb-1">Convert Forza Sliders to Hex/RGB:</span>
                      <div className="bg-black/45 p-3 rounded-lg text-xs font-mono text-emerald-400 flex items-center justify-between">
                        <span>node .agents/skills/forza-horizon-5-color-math/scripts/color-converter.js from-forza 0.26L 0.27L 0.32L</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Footer Navigation */}
        <div className="text-center mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#38BDF8] to-[#0EA5E9] text-white font-semibold rounded-lg transition-all transform hover:scale-105 shadow-md shadow-[#38BDF8]/10"
          >
            🎨 Browse Color Database
          </Link>
        </div>
      </div>
    </div>
  )
}
