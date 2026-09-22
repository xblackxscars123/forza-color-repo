'use client'

import React, { useState, useEffect, useCallback } from 'react'

interface FooterProps {
  isDarkMode: boolean
}

const FOOTER_CATEGORIES = [
  {
    title: 'Community',
    links: [
      { href: '/', label: 'Home' },
      { href: '/tuneforge', label: 'TuneForge' },
      { href: '/garage', label: 'Garage' },
      { href: '/palettes', label: 'Palettes' },
      { href: '/community', label: 'Community' },
      { href: '/telemetry', label: 'Telemetry' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { href: '/favorites', label: 'Favorites' },
      { href: '/livery-hub', label: 'Livery Hub' },
      { href: '/transitions', label: 'Transitions' },
      { href: '/mobile-dash', label: 'Mobile Dash' },
      { href: '/diagnostic-lab', label: 'Diagnostics' },
      { href: '/image-match', label: 'Image Match' },
      { href: '/location-finder', label: 'Locations' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy' },
      { href: '/terms', label: 'Terms' },
    ],
  },
  {
    title: 'About',
    links: [
      { href: '/how-to-use', label: '📖 Guide' },
      { href: '/blog', label: '📝 Blog' },
      { href: '/sitemap', label: '🗺️ Sitemap' },
      { href: '/about', label: 'About' },
      { href: '/help', label: 'Help' },
      { href: '/contact', label: 'Contact' },
    ],
  },
]

const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false)

  const handleScroll = useCallback(() => {
    setVisible(window.scrollY > 200)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 active:scale-90"
      style={{
        background: 'linear-gradient(135deg, var(--bamboo-stalk) 0%, var(--bamboo-stalk-2) 100%)',
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.25)',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
        cursor: 'pointer',
      }}
      aria-label="Back to top"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="18 15 12 9 6 15" />
      </svg>
    </button>
  )
}

const Footer: React.FC<FooterProps> = ({ isDarkMode }) => {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({})
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile, { passive: true })
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const toggleCategory = (title: string) => {
    setOpenCategories(prev => ({ ...prev, [title]: !prev[title] }))
  }

  return (
    <>
      <footer
        className={`py-5 mt-8 border-t ${
          isDarkMode
            ? 'bamboo-surface-dark border-[color:var(--bamboo-border)]'
            : 'bamboo-surface border-[color:var(--bamboo-border)]'
        }`}
      >
        <div className="container mx-auto px-4 text-center">
          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
            Credits: To the GTPlanet community, with special thanks to Terronium-12 (original
            creator), Frizbe (revival), and ongoing contributors Mitcho2001, JaCor653, and
            MadaraxUchiha, whose dedication built and maintained the Forza Color Database
            Spreadsheet.
          </p>
          <p className="mt-2 text-sm font-medium opacity-70 text-slate-600">
            Paint Tunes & ♥ By ResiRonin
          </p>

          {isMobile ? (
            <div className="mt-4 space-y-2">
              {FOOTER_CATEGORIES.map(cat => {
                const isOpen = !!openCategories[cat.title]
                return (
                  <div
                    key={cat.title}
                    className="border-t border-[color:var(--bamboo-border)] pt-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.title)}
                      className="w-full flex items-center justify-between py-3 px-3 min-h-[44px] rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 active:scale-95"
                      style={{ touchAction: 'manipulation' }}
                      aria-expanded={isOpen}
                      aria-controls={`footer-cat-${cat.title}`}
                    >
                      <span
                        className={`text-sm font-semibold ${
                          isDarkMode ? 'text-slate-300' : 'text-gray-700'
                        }`}
                      >
                        {cat.title}
                      </span>
                      <span
                        className={`text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      >
                        ▼
                      </span>
                    </button>
                    <div
                      id={`footer-cat-${cat.title}`}
                      className={`overflow-hidden transition-all duration-200 ${
                        isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 py-2">
                        {cat.links.map(link => (
                          <a
                            key={link.href}
                            href={link.href}
                            className={`text-xs inline-flex items-center min-h-[44px] min-w-[44px] px-1 py-0.5 transition-colors touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 ${
                              isDarkMode
                                ? 'text-slate-400 hover:text-white'
                                : 'text-gray-500 hover:text-gray-900 active:scale-95'
                            }`}
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <nav className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
              {FOOTER_CATEGORIES.flatMap(cat => cat.links).map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`${
                    isDarkMode
                      ? 'text-slate-400 hover:text-white'
                      : 'text-gray-500 hover:text-gray-900 active:scale-95'
                  } transition-colors touch-manipulation`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </footer>
      <BackToTopButton />
    </>
  )
}

export default Footer
