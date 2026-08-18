import React from 'react'

interface FooterProps {
  isDarkMode: boolean
}

const FOOTER_LINKS = [
  { href: '/', label: '🏠 Home' },
  { href: '/tuneforge', label: '🔧 TuneForge' },
  { href: '/garage', label: '🏎️ Garage' },
  { href: '/palettes', label: '🎨 Palettes' },
  { href: '/community', label: '🤝 Community' },
  { href: '/telemetry', label: '📡 Telemetry' },
  { href: '/favorites', label: '⭐ Favorites' },
  { href: '/livery-hub', label: '🎭 Livery Hub' },
  { href: '/transitions', label: '🌈 Transitions' },
  { href: '/mobile-dash', label: '📱 Mobile Dash' },
  { href: '/diagnostic-lab', label: '🔬 Diagnostics' },
  { href: '/image-match', label: '🖼️ Image Match' },
  { href: '/location-finder', label: '📍 Locations' },
  { href: '/how-to-use', label: '📖 Guide' },
  { href: '/blog', label: '📝 Blog' },
  { href: '/sitemap', label: '🗺️ Sitemap' },
  { href: '/about', label: 'About' },
  { href: '/help', label: 'Help' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
]

const Footer: React.FC<FooterProps> = ({ isDarkMode }) => {
  return (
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
          MadaraxUchiha, whose dedication built and maintained the Forza Color Database Spreadsheet.
        </p>
        <p className="mt-2 text-sm font-medium opacity-70 text-slate-600">
          Paint Tunes & ♥ By ResiRonin
        </p>
        <nav className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {FOOTER_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={`${isDarkMode ? 'text-slate-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'} transition-colors`}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}

export default Footer
