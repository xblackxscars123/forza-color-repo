'use client'

import { useState, useEffect } from 'react'
import { X, ChevronRight, Palette, Settings, Activity, BookOpen } from 'lucide-react'

type Step = {
  title: string
  description: string
  icon: React.ReactNode
  color: string
}

const STEPS: Step[] = [
  {
    title: 'Welcome to Forza Color Repo',
    description: 'Your ultimate toolkit for Forza Horizon 6. Search 40,000+ official paint colors, generate physics-based tunes, and analyze live telemetry.',
    icon: <Palette className="w-8 h-8" />,
    color: '#f97316',
  },
  {
    title: 'Color Search',
    description: 'Browse the full paint database by make, color type, or hex. Click any swatch to copy exact HSB values for in-game painting.',
    icon: <Palette className="w-8 h-8" />,
    color: '#f97316',
  },
  {
    title: 'TuneForge',
    description: 'Select your car and driving style to generate a baseline tune. All 902 cars have real weight, drivetrain, and stock gear data for accurate calculations.',
    icon: <Settings className="w-8 h-8" />,
    color: '#3b82f6',
  },
  {
    title: 'DiagnosticLab',
    description: 'Connect live telemetry for advanced analysis: phase-segmented corner analysis, ride frequency math, damper histograms, and feel dictionary diagnostics.',
    icon: <Activity className="w-8 h-8" />,
    color: '#22c55e',
  },
  {
    title: 'Getting Started',
    description: 'Enable Data Out in Forza settings (port 5300), run the telemetry bridge, and start exploring. Need help? Check the Help page anytime.',
    icon: <BookOpen className="w-8 h-8" />,
    color: '#a855f7',
  },
]

function getInitialVisibility() {
  // The tour now opens on first user interaction (see the useEffect below),
  // so it is never shown during the initial page load.
  return false
}

export default function TutorialPopup() {
  const [step, setStep] = useState(0)
  const [isVisible, setIsVisible] = useState(getInitialVisibility)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (localStorage.getItem('forza-tutorial-seen')) return
    const open = () => {
      setIsVisible(true)
      document.removeEventListener('input', open, true)
    }
    document.addEventListener('input', open, true)
    return () => document.removeEventListener('input', open, true)
  }, [])

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = () => {
    localStorage.setItem('forza-tutorial-seen', 'true')
    setIsVisible(false)
  }

  const handleSkip = () => {
    localStorage.setItem('forza-tutorial-seen', 'true')
    setIsVisible(false)
  }

  if (!isVisible) return null

  const current = STEPS[step]

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative max-w-lg w-full bg-[#11131A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Close button */}
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 pt-6">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-8 bg-white' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-8 pt-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
            style={{ background: `${current.color}20`, color: current.color }}
          >
            {current.icon}
          </div>

          <h2 className="text-2xl font-bold text-white mb-3">
            {current.title}
          </h2>

          <p className="text-white/70 leading-relaxed">
            {current.description}
          </p>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8 flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-sm text-white/40 hover:text-white/70 transition-colors"
          >
            Skip tour
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition-colors"
          >
            {step < STEPS.length - 1 ? (
              <>
                Next
                <ChevronRight className="w-4 h-4" />
              </>
            ) : (
              'Get Started'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
