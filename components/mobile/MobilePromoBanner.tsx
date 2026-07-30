'use client'

import React, { useState, useEffect } from 'react'

export default function MobilePromoBanner({ isDarkMode }: { isDarkMode: boolean }) {
  const [isMobile, setIsMobile] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  if (!isMobile || dismissed) return null

  return (
    <div className="mb-6 p-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 relative">
      <button
        onClick={() => setDismissed(true)}
        className="absolute top-3 right-3 text-slate-400 hover:text-white transition-colors"
        aria-label="Dismiss"
      >
        ✕
      </button>
      <div className="flex items-start gap-3">
        <span className="text-3xl">🎰</span>
        <div>
          <h3 className="font-bold text-emerald-400 text-sm mb-1">
            Try Color Wheelspin on Mobile
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Our top feature just got better. Spin the wheel to generate perfect harmony
            combos — JDM, Luxury, Retro, Neon, and 20+ modes. Up to 12 colors at once.
          </p>
          <a
            href="/mobile-dash"
            className="inline-block mt-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
          >
            Open Mobile Color Dash →
          </a>
        </div>
      </div>
    </div>
  )
}
