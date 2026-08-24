'use client'

import Link from 'next/link'
import TokyoBackground from '@/components/backgrounds/TokyoBackground'
import { getSecureAssetUrl } from '@/lib/utils/assetProtection'
import { useTheme } from '@/hooks/useTheme'

export default function LocationFinderPage() {
  const { isDarkMode } = useTheme()

  return (
    <div className={`relative h-screen w-screen overflow-hidden ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
      <TokyoBackground isDarkMode={isDarkMode} getSecureAssetUrl={getSecureAssetUrl} />

      {/* Floating header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className={`shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isDarkMode
                ? 'bg-gray-800/80 text-gray-300 hover:bg-gray-700 hover:text-white'
                : 'bg-white/80 text-gray-700 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <span>←</span>
            <span>Back</span>
          </Link>

          <div
            className={`flex-1 rounded-xl overflow-hidden p-4 ${
              isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
            }`}
          >
            <h1 className="text-lg font-bold">📍 Forza Horizon 6 — Japan Location Finder</h1>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Interactive map. Find barn finds, roads, landmarks, and more.
            </p>
          </div>
        </div>
      </div>

      {/* Fullscreen map */}
      <div className="absolute inset-0 z-10">
        <iframe
          src="https://mapgenie.io/forza-horizon-6/maps/japan?embed=light"
          className="w-full h-full border-0"
          title="Forza Horizon 6 Japan Map"
          allowFullScreen
          loading="lazy"
        />
      </div>

      {/* Floating footer */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-3 pointer-events-none">
        <p className={`text-xs text-center pointer-events-auto ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Map powered by{' '}
          <a
            href="https://mapgenie.io/forza-horizon-6/maps/japan"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-400"
          >
            MapGenie
          </a>
        </p>
      </div>
    </div>
  )
}