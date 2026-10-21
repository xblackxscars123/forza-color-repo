'use client'

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useTheme } from '@/hooks/useTheme'
import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { CarColor, DeviceInfo, ExtractedColor } from '@/types'
import { ErrorBoundary } from '@/lib/utils/errorBoundary'
import { cache } from '@/lib/utils/cache'
import { sanitizeSearchQuery, handleError } from '@/lib/utils/validation'
import { BadgeCheck } from 'lucide-react'

import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SimpleColorGrid from '@/components/color/SimpleColorGrid'
import VirtualColorGrid from '@/components/color/VirtualColorGrid'
import { indexedDBManager } from '@/lib/db/indexedDB'
import OptimizedSearchControls from '@/components/color/OptimizedSearchControls'
import ResponsiveLayout from '@/components/layout/ResponsiveLayout'
import TokyoBackground from '@/components/backgrounds/TokyoBackground'
import CreditsBackground from '@/components/backgrounds/CreditsBackground'
import { useAnalytics } from '@/hooks/useAnalytics'
import { usePerformance } from '@/hooks/usePerformance'
import { useOfflineStorage } from '@/hooks/useOfflineStorage'
import { useDeviceDetection } from '@/hooks/useDeviceDetection'
import { getSecureAssetUrl } from '@/lib/utils/assetProtection'
import { orderColorsForDisplay } from '@/lib/utils/colorListOrder'
import { getColorStats, loadCarColorsLazy } from '@/lib/services/colorDataStreaming'

import ProgressiveLoader from '@/components/system/ProgressiveLoader'
import GamingErrorBoundary from '@/components/error/GamingErrorBoundary'
import GamingSEO from '@/components/seo/GamingSEO'
import MobileGamingOptimizer from '@/app/components/MobileGamingOptimizer'
import ForzaColorSheetSEO from '@/components/seo/ForzaColorSheetSEO'
import StatusAlert from '@/components/system/StatusAlert'
import KeyboardShortcuts from '@/components/system/KeyboardShortcuts'
import OfflineIndicator from '@/components/system/OfflineIndicator'

// Heavy components loaded only when needed (reduces initial JS bundle ~40%)
const ImageColorExtractor = dynamic(() => import('@/components/color/ImageColorExtractor'), {
  ssr: false,
})
const AdvancedTools = dynamic(() => import('@/components/color/AdvancedTools'), { ssr: false })
const ColorComparison = dynamic(() => import('@/components/color/ColorComparison'), { ssr: false })
const HSBPopup = dynamic(() => import('@/components/color/HSBPopup'), { ssr: false })
const ColorRouletteHarmony = dynamic(() => import('@/components/color/ColorRouletteHarmony'), {
  ssr: false,
})
const HarmonyVisualizer = dynamic(() => import('@/components/color/HarmonyVisualizer'), {
  ssr: false,
})
const ColorGenerator = dynamic(() => import('@/components/color/ColorGenerator'), { ssr: false })
const PerformanceMonitor = dynamic(() => import('@/components/system/PerformanceMonitor'), {
  ssr: false,
})
const ColorAnalyticsDashboard = dynamic(
  () => import('@/components/color/ColorAnalyticsDashboard'),
  { ssr: false }
)
const CommunityTrends = dynamic(() => import('@/components/seo/CommunityTrends'), { ssr: false })

export default function ColorDashboardClient() {
  const [colors, setColors] = useState<CarColor[]>([])
  const [totalColors, setTotalColors] = useState<number>(0)
  const [trendingIds, setTrendingIds] = useState<Set<string>>(new Set())
  const [communityChoiceIds, setCommunityChoiceIds] = useState<Set<string>>(new Set())
  const [trendScores, setTrendScores] = useState<Map<string, number>>(new Map())
  const [, setLoading] = useState(true)
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMake, setSelectedMake] = useState('')
  const [selectedColorType, setSelectedColorType] = useState('')
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [colorHistory, setColorHistory] = useState<string[]>([])
  const [selectedHSBColor, setSelectedHSBColor] = useState<CarColor | null>(null)
  const [hsbPopupPosition, setHsbPopupPosition] = useState<{ clientX: number; clientY: number } | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const { isDarkMode, toggleTheme } = useTheme()
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([])
  const [harmonyColors, setHarmonyColors] = useState<CarColor[]>([])
  const [harmonyMode, setHarmonyMode] = useState('')
  const [allColors, setAllColors] = useState<CarColor[]>([]) // Original + Generated
  const [loadingProgress, setLoadingProgress] = useState<number>(0)
  const [showManufacturerBorders, setShowManufacturerBorders] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showComparison, setShowComparison] = useState(false)
  const [compareSelectedColors, setCompareSelectedColors] = useState<CarColor[]>([])
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const [showInsightsPanel, setShowInsightsPanel] = useState(false)
  const deviceInfo: DeviceInfo = useDeviceDetection()

  const [stats, setStats] = useState<{
    count: number
    manufacturerCount: number
    typeCount: number
  } | null>(null)
  const [allManufacturers, setAllManufacturers] = useState<string[]>([])

  const { track } = useAnalytics()
  usePerformance()
  useOfflineStorage()

  // Rotating Featured Colors — 200 random colors refreshed every 30 minutes
  const [featuredColors, setFeaturedColors] = useState<CarColor[]>([])

  useEffect(() => {
    if (allColors.length === 0) return

    const selectRandom = () => {
      const count = Math.min(200, allColors.length)
      const shuffled = [...allColors].sort(() => Math.random() - 0.5)
      setFeaturedColors(shuffled.slice(0, count))
    }

    selectRandom()
    const interval = setInterval(selectRandom, 30 * 60 * 1000) // 30 minutes
    return () => clearInterval(interval)
  }, [allColors])

  // Track online/offline status
  useEffect(() => {
    setIsOnline(navigator.onLine)
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Create favorites set for O(1) lookup
  const favoritesSet = useMemo(() => new Set(favorites), [favorites])

  // Handle generated colors with error handling
  const handleColorsGenerated = useCallback(
    (newColors: CarColor[]) => {
      try {
        const updatedColors = [...colors, ...newColors]
        setColors(updatedColors)
        setAllColors(updatedColors)
        cache.set('generated-colors', updatedColors)
      } catch (err) {
        const error = handleError(err)
        setError(error.message)
      }
    },
    [colors]
  )

  const featuredColorIds = useMemo(
    () =>
      new Set(
        featuredColors.map(color => `${color.make}-${color.colorName}-${color.year || 'unknown'}`)
      ),
    [featuredColors]
  )

  // Filter colors with caching and sanitization
  const filteredColors = useMemo(() => {
    const cacheKey = `filtered-${selectedMake}-${selectedColorType}-${searchQuery}-${showFavoritesOnly ? 'fav' : 'all'}-${trendScores.size}-${featuredColors.length}-${allColors.length}`
    const cached = cache.get<CarColor[]>(cacheKey)
    if (cached && allColors.length > 0) {
      return cached
    }

    const sanitizedQuery = sanitizeSearchQuery(searchQuery)
    const searchLower = sanitizedQuery.toLowerCase()

    const result = allColors.filter(color => {
      const matchesSearch =
        !sanitizedQuery ||
        color.colorName.toLowerCase().includes(searchLower) ||
        color.make.toLowerCase().includes(searchLower) ||
        (color.model && color.model.toLowerCase().includes(searchLower))

      const matchesMake = !selectedMake || color.make === selectedMake
      const matchesType = !selectedColorType || color.colorType === selectedColorType

      const colorId = `${color.make}-${color.colorName}-${color.year || 'unknown'}`
      const matchesFavorites = !showFavoritesOnly || favoritesSet.has(colorId)

      return matchesSearch && matchesMake && matchesType && matchesFavorites
    })

    return orderColorsForDisplay(result, featuredColorIds, trendScores)
  }, [
    allColors,
    featuredColorIds,
    featuredColors.length,
    favoritesSet,
    searchQuery,
    selectedMake,
    selectedColorType,
    showFavoritesOnly,
    trendScores,
  ])

  useEffect(() => {
    let cancelled = false

    // Persistent color cache tuning. The dataset is static, so a long
    // freshness window keeps repeat visits instant and offline, while a
    // background refresh still picks up new colors once a day.
    const COLOR_FRESH_WINDOW = 24 * 60 * 60 * 1000
    const COLOR_CACHE_TTL = 30 * 24 * 60 * 60 * 1000

    // Fetch every color from the paginated API. Used only by the
    // background refresh; the first-visit path below keeps its own
    // progressive loop so the grid can paint before the full dataset
    // arrives.
    const loadAllColorsFromNetwork = async (): Promise<CarColor[]> => {
      const initialResult = await loadCarColorsLazy(0, 500)
      const { colors: initialColors, total } = initialResult
      const allLoadedColors = [...initialColors]
      const batchSize = 500
      let loadedCount = initialColors.length
      while (loadedCount < total) {
        const result = await loadCarColorsLazy(loadedCount, batchSize)
        const newColors = result.colors
        if (newColors.length === 0) break
        loadedCount += newColors.length
        allLoadedColors.push(...newColors)
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      return allLoadedColors
    }

    const loadColors = async () => {
      try {
        // Check cache first
        const cachedColors = cache.get<CarColor[]>('color-data')
        if (cachedColors) {
          if (cancelled) return
          setColors(cachedColors)
          setAllColors(cachedColors)
          setTotalColors(cachedColors.length)
          setLoadingProgress(100)
          setLoading(false)
          setIsInitialLoad(false)
          return
        }

        // Persistent IndexedDB cache (repeat visits). Serves the last
        // good copy instantly, then refreshes in the background once the
        // copy is older than the freshness window so new colors arrive
        // without blocking the UI.
        let persisted: { colors: CarColor[]; savedAt: number } | null = null
        try {
          persisted = await indexedDBManager.getCache('color-data')
        } catch {
          persisted = null
        }
        if (persisted && Array.isArray(persisted.colors) && persisted.colors.length > 0) {
          if (cancelled) return
          setColors(persisted.colors)
          setAllColors(persisted.colors)
          setTotalColors(persisted.colors.length)
          setLoadingProgress(100)
          setLoading(false)
          setIsInitialLoad(false)
          if (Date.now() - persisted.savedAt > COLOR_FRESH_WINDOW) {
            loadAllColorsFromNetwork()
              .then(colors => {
                if (cancelled) return
                cache.set('color-data', colors, 10 * 60 * 1000)
                indexedDBManager
                  .setCache('color-data', { colors, savedAt: Date.now() }, COLOR_CACHE_TTL)
                  .catch(() => {})
              })
              .catch(() => {})
          }
          return
        }

        // Initial fast load: first 500 colors
        setLoadingProgress(10)
        const initialResult = await loadCarColorsLazy(0, 500)

        if (cancelled) return

        const { colors: initialColors, total } = initialResult
        const allLoadedColors = [...initialColors]
        setColors(initialColors)
        setAllColors(initialColors)
        setTotalColors(total)
        setLoadingProgress(40)
        setLoading(false)
        setIsInitialLoad(false)

        // Load remaining colors in background batches
        const batchSize = 500
        let loadedCount = initialColors.length

        while (loadedCount < total && !cancelled) {
          const result = await loadCarColorsLazy(loadedCount, batchSize)
          if (cancelled) return

          const newColors = result.colors
          if (newColors.length === 0) break

          loadedCount += newColors.length
          allLoadedColors.push(...newColors)

          setColors((prev) => [...prev, ...newColors])
          setAllColors((prev) => [...prev, ...newColors])
          setTotalColors(total)
          setLoadingProgress(Math.min(40 + (loadedCount / total) * 60, 99))

          // Small yield to keep UI responsive
          await new Promise(resolve => setTimeout(resolve, 0))
        }

        if (cancelled) return

        // Final update
        setLoadingProgress(100)
        cache.set('color-data', allLoadedColors, 10 * 60 * 1000)
        // Persist to IndexedDB so repeat visits load instantly.
        try {
          await indexedDBManager.setCache(
            'color-data',
            { colors: allLoadedColors, savedAt: Date.now() },
            COLOR_CACHE_TTL
          )
        } catch {
          // Storage unavailable or quota exceeded — non-fatal.
        }
      } catch (err) {
        if (cancelled) return
        const error = handleError(err)
        setError(error.message)
        setColors([])
        setAllColors([])
        setLoading(false)
        setIsInitialLoad(false)
      }
    }

    loadColors()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    getColorStats().then(setStats).catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/manufacturers', { next: { revalidate: 86400 } })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then((data: { manufacturers: string[] }) => {
        if (!cancelled && Array.isArray(data.manufacturers)) {
          setAllManufacturers(data.manufacturers)
        }
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  // Fallback timeout — uses ref to avoid stale closure re-runs
  const hasLoadedRef = useRef(false)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!hasLoadedRef.current && allColors.length === 0) {
        setError('Loading timeout - please refresh the page')
        setLoading(false)
        setIsInitialLoad(false)
      }
    }, 15000)
    return () => clearTimeout(timeout)
  }, [allColors.length])

  useEffect(() => {
    if (allColors.length > 0) hasLoadedRef.current = true
  }, [allColors.length])

  // Memoized data for performance
  const makes = useMemo(() => {
    if (allManufacturers.length > 0) return allManufacturers
    if (!allColors || !Array.isArray(allColors)) return []
    return Array.from(new Set(allColors.map(c => c.make))).sort()
  }, [allColors, allManufacturers])

  const colorTypes = useMemo(() => {
    if (!allColors || !Array.isArray(allColors)) return []
    return Array.from(
      new Set(allColors.map(c => c.colorType).filter(type => type && type.trim()))
    ).sort()
  }, [allColors])

  // The full dataset is loaded up-front — the grids handle their own
  // pagination/virtualization, so there is no chunked lazy loading here.

  // Load favorites from IndexedDB with localStorage fallback
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        // Try IndexedDB first
        const dbFavorites = await indexedDBManager.getFavorites()
        if (dbFavorites.length > 0) {
          setFavorites(dbFavorites)
          return
        }

        // Fallback to localStorage
        const saved = localStorage.getItem('forza-favorites')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed)) {
            setFavorites(parsed)
            // Migrate to IndexedDB
            await indexedDBManager.storeFavorites(parsed)
          }
        }
      } catch (err) {
        handleError(err)
        setFavorites([])
      }
    }

    loadFavorites()
  }, [])

  // Load Community Trends
  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await fetch('/api/analytics/community-trends/?limit=100')
        const data = await res.json()
        if (data.trends) {
          const trending = new Set<string>()
          const communityChoice = new Set<string>()
          const scores = new Map<string, number>()

          data.trends.forEach((t: { color_id: string; score: number }) => {
            scores.set(t.color_id, t.score)
            if (t.score > 50) communityChoice.add(t.color_id)
            else trending.add(t.color_id)
          })

          setTrendingIds(trending)
          setCommunityChoiceIds(communityChoice)
          setTrendScores(scores)
        }
      } catch (err) {
      }
    }
    fetchTrends()
  }, [])

  // Save favorites to IndexedDB and localStorage
  useEffect(() => {
    const saveFavorites = async () => {
      try {
        // Save to IndexedDB
        await indexedDBManager.storeFavorites(favorites)
        // Keep localStorage as backup
        localStorage.setItem('forza-favorites', JSON.stringify(favorites))
      } catch (err) {
        handleError(err)
        setError('Failed to save favorites')
      }
    }

    if (favorites.length > 0) {
      saveFavorites()
    }
  }, [favorites])

  // Toggle favorite function
  const toggleFavorite = useCallback(
    (colorId: string) => {
      setFavorites(prev => {
        const adding = !prev.includes(colorId)
        if (adding) {
          // Track the favorite action
          const color = allColors.find(
            c => `${c.make}-${c.colorName}-${c.year || 'unknown'}` === colorId
          )
          if (color) {
            track({
              action: 'favorite',
              colorName: color.colorName,
              make: color.make,
              year: color.year,
            })

            const sessionId = localStorage.getItem('forza-session-id') || 'anonymous'
            fetch('/api/analytics/track-like', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ color_id: colorId, session_id: sessionId }),
            }).catch(() => {})
          }
          return [...prev, colorId]
        } else {
          return prev.filter(id => id !== colorId)
        }
      })
    },
    [allColors, track]
  )

  // Handle color selection with history tracking
  const handleColorSelect = useCallback(
    (color: CarColor) => {
      const colorId = `${color.make}-${color.colorName}-${color.year || 'unknown'}`

      // Track view action
      track({ action: 'view', colorName: color.colorName, make: color.make, year: color.year })

      setColorHistory(prev => {
        const filtered = prev.filter(id => id !== colorId)
        return [colorId, ...filtered.slice(0, 49)] // Keep last 50
      })
    },
    [track]
  )

  // Resolve recently viewed colors from history IDs
  const recentColors = useMemo(() => {
    if (colorHistory.length === 0 || allColors.length === 0) return []
    return colorHistory
      .map(id => {
        const match = allColors.find(c => `${c.make}-${c.colorName}-${c.year || 'unknown'}` === id)
        return match || null
      })
      .filter(Boolean)
      .slice(0, 8)
  }, [colorHistory, allColors])

  // Show color HSB/details (used by child components)
  const showColorHSB = useCallback(
    (color: CarColor, position?: { clientX: number; clientY: number }) => {
      handleColorSelect(color)
      setSelectedHSBColor(color)
      if (position) {
        setHsbPopupPosition(position)
      }
    },
    [handleColorSelect]
  )

  if (isInitialLoad) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center relative overflow-hidden text-white">
        {/* Subtle cyan ambient glow */}
        <div className="absolute inset-0 bg-gradient-radial from-cyan-900/15 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col items-center gap-6 text-center px-4">
          {/* Neutral loading spinner */}
          <div
            className="h-12 w-12 rounded-full border-4 border-cyan-500/30 border-t-cyan-400 animate-spin"
            aria-hidden="true"
          />

          <h1 className="text-2xl font-bold tracking-wide text-[#38BDF8]">
            Loading Paint Codes…
          </h1>

          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            Loading colors. Progress {Math.round(loadingProgress)} percent.
          </div>

          {/* Loading bar */}
          <div className="w-56 h-2 rounded-full bg-gray-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full transition-all duration-300"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>

          <p className="text-sm text-slate-400/70">
            {loadingProgress < 30 && 'Sorting paint codes…'}
            {loadingProgress >= 30 && loadingProgress < 60 && 'Loading manufacturers…'}
            {loadingProgress >= 60 && loadingProgress < 90 && 'Filtering colors…'}
            {loadingProgress >= 90 && 'Almost ready…'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      <GamingErrorBoundary>
        <GamingSEO isDarkMode={isDarkMode} deviceInfo={deviceInfo} />
        <ForzaColorSheetSEO
          colorCount={stats?.count ?? allColors.length}
          manufacturerCount={stats?.manufacturerCount ?? makes.length}
        />
        <MobileGamingOptimizer deviceInfo={deviceInfo} />
      </GamingErrorBoundary>
      <TokyoBackground isDarkMode={isDarkMode} getSecureAssetUrl={getSecureAssetUrl} />
      <CreditsBackground isDarkMode={isDarkMode} />
      <ProgressiveLoader
        progress={loadingProgress}
        isDarkMode={isDarkMode}
        deviceInfo={deviceInfo}
      />
      <div
        className={`relative z-10 font-sans min-h-screen ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}
      >
        <Header isDarkMode={isDarkMode} onToggleTheme={toggleTheme} />

        <OfflineIndicator isOnline={isOnline} />

        <main id="main-content" tabIndex={-1} className="outline-none">
          {/* Error Display */}
          {error && (
            <StatusAlert
              title="Unable to load colors"
              message={error}
              variant="error"
              isDarkMode={isDarkMode}
              onDismiss={() => setError(null)}
              onRetry={() => window.location.reload()}
            />
          )}

          <ErrorBoundary
            onError={error => {
              setError(error.message)
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ResponsiveLayout>
                {/* Hero — utility-first value proposition */}
                <div className="mb-6">
                  <h2 className="text-2xl md:text-3xl font-heading font-bold tracking-tight mb-2">
                    <span className="text-[color:var(--bamboo-stalk)]">
                      {(stats?.count ?? totalColors ?? allColors.length) > 0
                        ? `${(stats?.count ?? totalColors ?? allColors.length).toLocaleString()}+ OEM Paint Codes & In-Game HSB Values`
                        : 'OEM Paint Codes & In-Game HSB Values'}
                    </span>
                  </h2>
                  <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Search by manufacturer, hex code, or paint finish. Click any swatch to copy HSB
                    slider coordinates for FH5 & Motorsport.
                    {(stats?.manufacturerCount ?? makes.length) > 0 && (
                      <span className="block mt-1">
                        <span className="font-semibold">{stats?.manufacturerCount ?? makes.length}</span> manufacturers indexed
                        —{' '}
                        <span className="font-semibold">
                          {(stats?.count ?? totalColors ?? allColors.length).toLocaleString()}
                        </span>{' '}
                        total swatches.
                      </span>
                    )}
                  </p>
                </div>

                {/* Search Controls — primary action */}
                <OptimizedSearchControls
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedMake={selectedMake}
                  onMakeChange={setSelectedMake}
                  selectedColorType={selectedColorType}
                  onColorTypeChange={setSelectedColorType}
                  makes={makes}
                  colorTypes={colorTypes.filter((t): t is string => typeof t === 'string')}
                  isDarkMode={isDarkMode}
                  showManufacturerBorders={showManufacturerBorders}
                  onToggleManufacturerBorders={() =>
                    setShowManufacturerBorders(!showManufacturerBorders)
                  }
                  favoritesCount={favorites.length}
                  showFavoritesOnly={showFavoritesOnly}
                  onToggleShowFavoritesOnly={() => setShowFavoritesOnly(prev => !prev)}
                />

                <CommunityTrends
                  allColors={allColors}
                  isDarkMode={isDarkMode}
                  onColorSelect={showColorHSB}
                  limit={100}
                />
              </ResponsiveLayout>
            </motion.div>

            {/* Full-width Color Gallery — main browseable list */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`w-full ${isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'}`}
            >
              {/* Gallery header bar */}
              <div
                className={`flex items-center gap-2 px-4 py-2 border-b ${isDarkMode ? 'border-gray-700/50' : 'border-gray-200'}`}
              >
                <span className="text-xl">🏆</span>
                <span
                  className={`font-bold text-sm ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}
                >
                  ALL COLORS
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  </div>
                  <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                    {filteredColors.length} colors
                  </span>
                </div>
              </div>

              {filteredColors.length > 1000 ? (
                <VirtualColorGrid
                  colors={filteredColors}
                  onColorSelect={handleColorSelect}
                  onShowInfo={showColorHSB}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  isDarkMode={isDarkMode}
                />
              ) : (
                <div className="p-1">
                  <SimpleColorGrid
                    colors={filteredColors}
                    onColorSelect={handleColorSelect}
                    onShowInfo={showColorHSB}
                    favorites={favorites}
                    onToggleFavorite={toggleFavorite}
                    isDarkMode={isDarkMode}
                    trendingIds={trendingIds}
                    communityChoiceIds={communityChoiceIds}
                  />
                </div>
              )}
            </motion.div>

            {/* Tools — below gallery for engaged / returning users */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <ResponsiveLayout>
                {/* Community Feedback / Bug Report Call to Action */}
                <div
                  className={`mb-6 p-4 rounded-xl border transition-all ${isDarkMode ? 'border-red-500/30 bg-red-950/10 hover:border-red-500/50' : 'border-red-400 bg-red-50 hover:border-red-500'}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">💬</span>
                        <span className="font-extrabold text-sm uppercase tracking-wider text-red-500">
                          Help Us Improve the Database
                        </span>
                      </div>
                      <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        Help us perfect the database! Report any bugs, request missing
                        manufacturers, or report inaccurate HSB values on our community thread.
                      </p>
                    </div>
                    <a
                      href="https://www.reddit.com/r/ForzaHorizon6/comments/1u4j856/comment/ozkgtuy/?screen_view_count=2&ext-referrer=EXTERNAL"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-colors shrink-0 shadow-lg shadow-red-950/30"
                    >
                      <span>Share Feedback</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  </div>
                </div>

                {/* Garage Stats */}
                <div
                  className={`relative mb-8 rounded-xl overflow-hidden p-6 ${
                    isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">🏁</span>
                    <span className="font-bold text-lg" style={{ color: 'var(--bamboo-stalk)' }}>
                      FORZA GARAGE
                    </span>
                  </div>
                  <div className="text-base opacity-90">
                    {(stats?.count ?? totalColors ?? allColors.length).toLocaleString()} colors •{' '}
                    {(stats?.manufacturerCount ?? makes.length).toLocaleString()} manufacturers •{' '}
                    {favorites.length}{' '}
                    favorites
                  </div>
                </div>

                {/* Recently Viewed */}
                {recentColors.length > 0 && (
                  <div
                    className={`relative mb-8 rounded-xl overflow-hidden p-6 ${
                      isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">🕐</span>
                      <span className="font-bold text-lg" style={{ color: 'var(--bamboo-stalk)' }}>
                        RECENTLY VIEWED
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentColors.map(color => {
                        if (!color) return null
                        const colorId = `${color.make}-${color.colorName}-${color.year || 'unknown'}`
                        return (
                          <button
                            key={colorId}
                            onClick={() => showColorHSB(color)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors ${
                              isDarkMode
                                ? 'border-gray-700 hover:border-green-500/50 bg-gray-800/50'
                                : 'border-gray-300 hover:border-green-400 bg-gray-100'
                            }`}
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-gray-600 shrink-0"
                              style={{
                                background: `hsl(${color.color1.h * 360}, ${color.color1.s * 100}%, ${color.color1.b * 100}%)`,
                              }}
                            />
                            <span className="text-xs truncate max-w-[120px] flex items-center">
                              {color.colorName}
                              {color.original_hex && (
                                <span
                                  title={`Validated against Paintlib (${color.original_hex})`}
                                  className="ml-1 shrink-0 inline-flex items-center align-text-bottom"
                                >
                                  <BadgeCheck className="w-3.5 h-3.5 text-green-500" />
                                </span>
                              )}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Tuning Tools */}
                <div
                  className={`relative mb-6 rounded-xl overflow-hidden p-4 ${
                    isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🔧</span>
                    <span className="font-bold" style={{ color: 'var(--bamboo-stalk)' }}>
                      TUNING TOOLS
                    </span>
                  </div>
                  
                  <GamingErrorBoundary>
                    <div
                      className={`grid gap-3 ${
                        deviceInfo.isMobile
                          ? 'grid-cols-1'
                          : deviceInfo.isTablet
                            ? 'grid-cols-2'
                            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      }`}
                    >
                      <div
                        className={`p-3 rounded-lg border ${isDarkMode ? 'bamboo-surface-dark border-gray-700' : 'bamboo-surface border-gray-300'}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">📸</span>
                          <span
                            className="text-sm font-semibold"
                            style={{ color: 'var(--bamboo-stalk)' }}
                          >
                            PAINT SCANNER
                          </span>
                        </div>
                        <ImageColorExtractor
                          colors={allColors}
                          onColorsExtracted={setExtractedColors}
                          onColorsFound={() => {}}
                          onColorSelect={showColorHSB}
                          isDarkMode={isDarkMode}
                        />
                        <div className="mt-2 text-xs text-center">
                          <a
                            href="/image-match"
                            className="tap-target hover:underline"
                            style={{ color: 'var(--bamboo-stalk)' }}
                          >
                            Try standalone image‑to‑paint tool
                          </a>
                        </div>
                      </div>

                      <div
                        className={`p-3 rounded-lg border ${isDarkMode ? 'bamboo-surface-dark border-gray-700' : 'bamboo-surface border-gray-300'}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">🎰</span>
                          <span
                            className="text-sm font-semibold"
                            style={{ color: 'var(--bamboo-stalk)' }}
                          >
                            COLOR ROULETTE
                          </span>
                        </div>
                        <ColorRouletteHarmony
                          colors={allColors}
                          isDarkMode={isDarkMode}
                          onColorSelect={showColorHSB}
                          onHarmonyGenerated={(colors: CarColor[], mode: string) => {
                            setHarmonyColors(colors)
                            setHarmonyMode(mode)
                          }}
                        />
                      </div>

                      <div
                        className={`p-3 rounded-lg border ${isDarkMode ? 'bamboo-surface-dark border-gray-700' : 'bamboo-surface border-gray-300'}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">🎨</span>
                          <span
                            className="text-sm font-semibold"
                            style={{ color: 'var(--bamboo-stalk)' }}
                          >
                            HARMONY DISPLAY
                          </span>
                        </div>
                        <HarmonyVisualizer
                          currentHarmony={harmonyColors}
                          harmonyMode={harmonyMode}
                          isDarkMode={isDarkMode}
                          onColorSelect={showColorHSB}
                        />
                      </div>
                    </div>
                  </GamingErrorBoundary>
                </div>

                {/* Paint Booth */}
                <div
                  className={`relative mb-8 rounded-xl overflow-hidden p-6 ${
                    isDarkMode
                      ? 'bg-gradient-to-r from-green-900/50 to-teal-900/50'
                      : 'bg-gradient-to-r from-green-100 to-teal-100'
                  } border-2 ${isDarkMode ? 'border-green-500/30' : 'border-green-400/40'}`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">🎨</span>
                    <span
                      className={`font-bold text-lg ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}
                    >
                      PAINT BOOTH
                    </span>
                  </div>
                  <GamingErrorBoundary>
                    <ColorGenerator
                      colors={colors}
                      isDarkMode={isDarkMode}
                      onColorsGenerated={handleColorsGenerated}
                      isMobile={deviceInfo.isMobile}
                    />
                  </GamingErrorBoundary>
                </div>

                {/* Advanced Tools + Analytics (collapsible) */}
                {allColors.length > 0 && (
                  <div
                    className={`relative mb-8 rounded-xl overflow-hidden p-6 ${
                      isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🛠️</span>
                        <span className="font-bold text-lg" style={{ color: 'var(--bamboo-stalk)' }}>
                          ADVANCED TOOLS & ANALYTICS
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowInsightsPanel(prev => !prev)}
                        className="bamboo-button-ghost px-3 py-2 rounded-lg text-sm font-semibold"
                        aria-expanded={showInsightsPanel}
                        aria-controls="insights-panel"
                      >
                        {showInsightsPanel ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    {!showInsightsPanel && (
                      <div className="text-sm opacity-80">
                        Hidden by default to keep the homepage cleaner.
                      </div>
                    )}

                    {showInsightsPanel && (
                      <div id="insights-panel" className="mt-4">
                        <div className="mb-6">
                          <GamingErrorBoundary>
                            <AdvancedTools
                              colors={allColors}
                              isDarkMode={isDarkMode}
                              isMobile={deviceInfo.isMobile}
                              onColorSelect={showColorHSB}
                            />
                          </GamingErrorBoundary>
                        </div>

                        <div>
                          <ColorAnalyticsDashboard colors={allColors} isDarkMode={isDarkMode} />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Results Display */}
                {(extractedColors.length > 0 || harmonyColors.length > 0) && (
                  <div
                    className={`mb-6 rounded-lg backdrop-blur-sm shadow-lg animate-slide-up ${
                      isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
                    } ${deviceInfo.isMobile ? 'p-3' : 'p-5'}`}
                  >
                    {extractedColors.length > 0 && (
                      <div className={deviceInfo.isMobile ? 'mb-3' : 'mb-4'}>
                        <h3
                          className={`font-semibold mb-3 text-readable ${isDarkMode ? 'text-white' : 'text-gray-900'} ${
                            deviceInfo.isMobile ? 'text-base' : 'text-lg'
                          }`}
                        >
                          🎨 Extracted Colors
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {extractedColors
                            .slice(0, deviceInfo.isMobile ? 6 : 8)
                            .map((color, index) => (
                              <button
                                key={index}
                                onClick={e => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  const rgbToHsb = (r: number, g: number, b: number) => {
                                    r /= 255
                                    g /= 255
                                    b /= 255
                                    const max = Math.max(r, g, b),
                                      min = Math.min(r, g, b)
                                    const diff = max - min
                                    const brightness = max
                                    const saturation = max === 0 ? 0 : diff / max
                                    let hue = 0
                                    if (diff !== 0) {
                                      switch (max) {
                                        case r:
                                          hue = (g - b) / diff + (g < b ? 6 : 0)
                                          break
                                        case g:
                                          hue = (b - r) / diff + 2
                                          break
                                        case b:
                                          hue = (r - g) / diff + 4
                                          break
                                      }
                                      hue /= 6
                                    }
                                    return { h: hue, s: saturation, b: brightness }
                                  }
                                  const hsb = rgbToHsb(color.rgb[0], color.rgb[1], color.rgb[2])
                                  const fakeColor: CarColor = {
                                    colorName: `Extracted Color ${index + 1}`,
                                    make: 'Image Extract',
                                    model: '',
                                    year: null,
                                    colorType: 'Extracted',
                                    color1: hsb,
                                    color2: hsb,
                                  }
                                  showColorHSB(fakeColor)
                                }}
                                className={`rounded border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer gpu-accelerated ${
                                  deviceInfo.isMobile ? 'w-6 h-6' : 'w-8 h-8'
                                }`}
                                style={{
                                  backgroundColor: `rgb(${color.rgb[0]}, ${color.rgb[1]}, ${color.rgb[2]})`,
                                }}
                              />
                            ))}
                        </div>
                      </div>
                    )}

                    {harmonyColors.length > 0 && (
                      <div>
                        <h3
                          className={`font-semibold mb-3 text-readable ${isDarkMode ? 'text-white' : 'text-gray-900'} ${
                            deviceInfo.isMobile ? 'text-base' : 'text-lg'
                          }`}
                        >
                          🎰 Harmony Colors
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {harmonyColors
                            .slice(0, deviceInfo.isMobile ? 4 : 6)
                            .map((color, index) => (
                              <button
                                key={index}
                                onClick={e => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  showColorHSB(color)
                                }}
                                className={`rounded border border-gray-300 hover:border-blue-500 transition-colors gpu-accelerated focus-visible ${
                                  deviceInfo.isMobile ? 'w-6 h-6' : 'w-8 h-8'
                                }`}
                                style={{
                                  background: `hsl(${color.color1.h * 360}, ${color.color1.s * 100}%, ${color.color1.b * 100}%)`,
                                }}
                                aria-label={`Select ${color.colorName} from ${color.make}`}
                              />
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ResponsiveLayout>
            </motion.div>
          </ErrorBoundary>
        </main>

        {/* Quick Links to All Tools */}
        <div className={`max-w-5xl mx-auto px-4 mt-8 mb-4`}>
          <div className={`p-4 rounded-xl border ${isDarkMode ? 'bamboo-surface-dark border-gray-700' : 'bamboo-surface border-gray-200'}`}>
            <h2 className="text-sm font-bold mb-3 uppercase tracking-wider" style={{ color: 'var(--bamboo-stalk)' }}>
              🗺️ All Tools & Pages
            </h2>
            <div className="flex flex-wrap gap-2">
               {[
                 { href: '/tuneforge', label: '🔧 TuneForge', special: false },
                 { href: '/garage', label: '🏎️ Garage', special: false },
                 { href: '/palettes', label: '🎨 Palettes', special: false },
                 { href: '/community', label: '🤝 Community', special: false },
                 { href: '/telemetry', label: '⚡ Telemetry', special: true },
                 { href: '/favorites', label: '⭐ Favorites', special: false },
                 { href: '/livery-hub', label: '🎭 Livery Hub', special: false },
                 { href: '/transitions', label: '🌈 Transitions', special: false },
                 { href: '/mobile-dash', label: '📱 Mobile Dash', special: false },
                 { href: '/diagnostic-lab', label: '🔬 Diagnostics', special: false },
                 { href: '/image-match', label: '🖼️ Image Match', special: false },
                 { href: '/location-finder', label: '📍 Locations', special: false },
                 { href: '/how-to-use', label: '📖 Guide', special: false },
                 { href: '/blog', label: '📝 Blog', special: false },
                 { href: '/sitemap', label: '🗺️ Full Sitemap', special: false },
               ].map(link => (
                 <a
                   key={link.href}
                   href={link.href}
                   className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                     link.special
                       ? 'bg-green-500/20 text-green-400 border border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.5)] hover:shadow-[0_0_25px_rgba(34,197,94,0.8)] hover:bg-green-500/30 animate-pulse'
                       : `${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`
                   }`}
                 >
                   {link.label}
                 </a>
              ))}
            </div>
          </div>
        </div>

        <Footer isDarkMode={isDarkMode} />

        <GamingErrorBoundary>
          <PerformanceMonitor isDarkMode={isDarkMode} deviceInfo={deviceInfo} />
        </GamingErrorBoundary>

        <ColorComparison
          colors={allColors}
          isDarkMode={isDarkMode}
          isOpen={showComparison}
          onClose={() => setShowComparison(false)}
          selectedColors={compareSelectedColors}
          setSelectedColors={setCompareSelectedColors}
        />

        <HSBPopup
          color={selectedHSBColor! as CarColor}
          isOpen={!!selectedHSBColor}
          onClose={() => {
            setSelectedHSBColor(null)
            setHsbPopupPosition(null)
          }}
          isDarkMode={isDarkMode}
          position={hsbPopupPosition}
        />

        <KeyboardShortcuts
          onToggleTheme={toggleTheme}
          onToggleSearch={() => setShowAdvancedSearch(!showAdvancedSearch)}
          onToggleComparison={() => setShowComparison(!showComparison)}
          isDarkMode={isDarkMode}
        />
      </div>
    </>
  )
}



