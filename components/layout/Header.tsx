'use client'

import React, { useState, useEffect, useRef } from 'react'
import { HeaderProps } from '@/types'
import { ErrorBoundary } from '@/lib/utils/errorBoundary'
import Button from '@/components/ui/Button'
import SettingsPanel from '@/components/settings/SettingsPanel'
import { useSettings } from '@/hooks/useSettings'

const Header: React.FC<HeaderProps> = ({ isDarkMode, onToggleTheme }) => {
  const { settings, initialized } = useSettings()
  const [moreOpen, setMoreOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  // Close "More" menu when clicking outside
  useEffect(() => {
    if (!moreOpen) return
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [moreOpen])

  return (
    <ErrorBoundary>
      <header className="py-3 sm:py-6 text-center bg-transparent relative z-[100]">
        <Button
          onClick={onToggleTheme}
          variant="ghost"
          size="md"
          className="fixed top-3 left-3 z-50 rounded-full shadow-lg border-2"
          aria-label="Toggle theme"
          style={{ minHeight: '40px', minWidth: '40px' }}
        >
          <span className="text-lg sm:text-xl">{isDarkMode ? '☀️' : '🌙'}</span>
        </Button>
        <Button
          onClick={() => setSettingsOpen(true)}
          variant="ghost"
          size="md"
          className="fixed top-3 right-3 z-50 rounded-full shadow-lg border-2"
          aria-label="Appearance settings"
          style={{ minHeight: '40px', minWidth: '40px' }}
        >
          <span className="text-lg sm:text-xl">⚙️</span>
        </Button>
        <h1 className="text-2xl sm:text-4xl md:text-6xl font-bold tracking-tight animate-fade-in-up px-4 py-2 sm:py-4 rounded-lg inline-block bamboo-surface-dark font-heading relative">
          <span className="iridescent-text">Forza Color Repo</span>
          <span
            className="sparkle-overlay absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            <span className="sparkle-dot s1" />
            <span className="sparkle-dot s2" />
            <span className="sparkle-dot s3" />
            <span className="sparkle-dot s4" />
            <span className="sparkle-dot s5" />
          </span>
        </h1>
        <p className={`mt-2 text-base font-medium max-w-full mx-auto px-4 break-words ${isDarkMode ? 'text-[color:var(--bamboo-ink-secondary)]' : 'text-gray-600'}`}>
          Made with love by Logic with credits to the legends at GTPLANET
        </p>

        {/* Primary nav — simplified to reduce visual density */}
        <div className="mt-5 flex flex-wrap justify-center gap-3 px-2">
          <Button as="a" href="/tuneforge" variant="primary" size="responsive" className="hover-lift">
            🔧 TuneForge Lab
          </Button>
          <Button as="a" href="/garage" variant="primary" size="responsive" className="hover-lift">
            🏎️ Car Database
          </Button>
          <Button as="a" href="/palettes" variant="primary" size="responsive" className="hover-lift">
            🎨 Palettes
          </Button>
          <Button as="a" href="/community" variant="primary" size="responsive" className="hover-lift hidden sm:inline-flex">
            🤝 Community
          </Button>

          {/* More dropdown with click-outside-to-close */}
          <div ref={moreRef} className="relative">
            <button
              onClick={() => setMoreOpen(prev => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1 px-3 py-2 sm:px-5 sm:py-3 text-xs sm:text-base bamboo-button rounded-lg font-medium"
            >
              More{' '}
              <span className={`transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}>
                ▾
              </span>
            </button>

            {moreOpen && (
              <div
                className={`absolute right-0 mt-2 z-50 min-w-[190px] rounded-xl shadow-2xl border py-2 flex flex-col ${
                  isDarkMode
                    ? 'bamboo-surface-dark border-gray-700'
                    : 'bamboo-surface border-gray-200'
                }`}
                role="menu"
              >
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/location-finder"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  📍 Location Finder
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/how-to-use"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  📖 Paint & Tune Guide
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/blog"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  📝 Color Blog
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/image-match"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  🖼️ Image Match
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/telemetry"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  📡 Telemetry
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/sitemap"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  🗺️ Sitemap
                </a>
                <hr className={`my-1 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`} />
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/about"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  ℹ️ About
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/help"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  ❓ Help
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/contact"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  ✉️ Contact
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/privacy"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  🔒 Privacy
                </a>
                <a
                  onClick={() => setMoreOpen(false)}
                  href="/terms"
                  role="menuitem"
                  className="px-4 py-2 hover:bg-white/10 transition-colors text-sm text-left"
                >
                  📜 Terms
                </a>
              </div>
            )}
          </div>
        </div>

        {initialized && (
          <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} isDarkMode={isDarkMode} />
        )}
      </header>
    </ErrorBoundary>
  )
}

export default Header
