'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import TokyoBackground from '@/components/backgrounds/TokyoBackground'
import { getSecureAssetUrl } from '@/lib/utils/assetProtection'

export default function LocationFinderPage() {
  const [isDarkMode, setIsDarkMode] = useState(true)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    setIsDarkMode(savedTheme !== 'light')
  }, [])

  return (
    <div className={`min-h-screen ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
      <TokyoBackground isDarkMode={isDarkMode} getSecureAssetUrl={getSecureAssetUrl} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Back to Colors link */}
        <Link
          href="/"
          className={`inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isDarkMode
              ? 'bg-gray-800/80 text-gray-300 hover:bg-gray-700 hover:text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
          }`}
        >
          <span>←</span>
          <span>Back to Colors</span>
        </Link>

        {/* Page header */}
        <div
          className={`relative mb-6 rounded-xl overflow-hidden p-6 ${
            isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
          }`}
        >
          <h1 className="text-2xl font-bold mb-2">📍 Forza Horizon 6 — Japan Location Finder</h1>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Interactive map of Japan from Forza Horizon 6. Find barn finds, roads, landmarks, and more.
          </p>
        </div>

        {/* Map embed */}
        <div
          className={`rounded-xl overflow-hidden border ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}
          style={{ position: 'relative', width: '100%', height: '500px' }}
        >
          <iframe
            src="https://mapgenie.io/forza-horizon-6/maps/japan?embed=light"
            height="500"
            style={{ position: 'relative', width: '100%', border: 'none' }}
            title="Forza Horizon 6 Japan Map"
            allowFullScreen
            loading="lazy"
          />
        </div>

        <p className={`text-xs mt-3 text-center ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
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