'use client'

import { useTheme } from '@/hooks/useTheme'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const SECTIONS = [
  {
    title: 'Core Tools',
    items: [
      { href: '/', label: 'Home', desc: 'Color database dashboard with search, filters, and 3D preview' },
      { href: '/tuneforge', label: 'TuneForge Lab', desc: 'Physics-based tuning calculator with AI assistance' },
      { href: '/garage', label: 'Car Database', desc: 'Browse cars by manufacturer, class, and year' },
      { href: '/palettes', label: 'Palettes', desc: 'Curated color palettes and combinations' },
      { href: '/community', label: 'Community', desc: 'Share liveries, tunes, and connect with other players' },
    ],
  },
  {
    title: 'Analysis & Telemetry',
    items: [
      { href: '/telemetry', label: 'Telemetry', desc: 'Live FH6 Data Out dashboard with lap recording and analysis' },
      { href: '/image-match', label: 'Image Match', desc: 'Upload photos to extract and match Forza colors' },
      { href: '/diagnostic-lab', label: 'Diagnostic Lab', desc: 'Advanced color diagnostics and validation tools' },
      { href: '/mobile-dash', label: 'Mobile Dash', desc: 'Mobile-optimized telemetry and stats dashboard' },
    ],
  },
  {
    title: 'Customization',
    items: [
      { href: '/livery-hub', label: 'Livery Hub', desc: 'Browse and share livery designs and decals' },
      { href: '/transitions', label: 'Transitions', desc: 'Color transition tools and gradient generators' },
      { href: '/favorites', label: 'Favorites', desc: 'Your saved colors, tunes, and liveries' },
      { href: '/location-finder', label: 'Location Finder', desc: 'Find in-game locations and photo spots' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { href: '/how-to-use', label: 'Paint & Tune Guide', desc: 'Step-by-step tutorials and best practices' },
      { href: '/blog', label: 'Color Blog', desc: 'Articles, updates, and community highlights' },
      { href: '/forza-color-sheet', label: 'Color Sheet', desc: 'Printable reference sheet for paint codes' },
      { href: '/companion', label: 'Companion', desc: 'Quick reference tools and calculators' },
    ],
  },
  {
    title: 'Developer & Admin',
    items: [
      { href: '/dev/analytics', label: 'Dev Analytics', desc: 'Internal analytics dashboard (password protected)' },
      { href: '/dev/sw-diagnostics', label: 'SW Diagnostics', desc: 'Service Worker and PWA diagnostics' },
      { href: '/ui-showcase', label: 'UI Showcase', desc: 'Component library and design system preview' },
    ],
  },
  {
    title: 'Legal & Info',
    items: [
      { href: '/about', label: 'About', desc: 'Project info, credits, and acknowledgments' },
      { href: '/help', label: 'Help', desc: 'FAQ, troubleshooting, and support' },
      { href: '/contact', label: 'Contact', desc: 'Get in touch with the team' },
      { href: '/privacy', label: 'Privacy', desc: 'Privacy policy and data handling' },
      { href: '/terms', label: 'Terms', desc: 'Terms of service and usage' },
    ],
  },
  {
    title: 'Navigation',
    items: [
      { href: '/sitemap', label: 'Sitemap', desc: 'This page — every tool and page in one place' },
    ],
  },
]

export default function SitemapPage() {
  const { isDarkMode } = useTheme()

  return (
    <div className={`min-h-screen ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
      <Header isDarkMode={isDarkMode} onToggleTheme={() => {}} />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">🗺️ Site Map</h1>
        <p className={`mb-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Every tool, feature, and page in Forza Color Repo — all in one place.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SECTIONS.map(section => (
            <div
              key={section.title}
              className={`p-5 rounded-xl border ${
                isDarkMode ? 'bamboo-surface-dark border-gray-700' : 'bamboo-surface border-gray-200'
              }`}
            >
              <h2 className="text-lg font-bold mb-3" style={{ color: 'var(--bamboo-stalk)' }}>
                {section.title}
              </h2>
              <ul className="space-y-2">
                {section.items.map(item => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className={`block p-2 rounded-lg transition-colors ${
                        isDarkMode
                          ? 'hover:bg-white/5 text-gray-300'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="font-medium text-sm">{item.label}</div>
                      <div className={`text-xs mt-0.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        {item.desc}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Footer isDarkMode={isDarkMode} />
    </div>
  )
}
