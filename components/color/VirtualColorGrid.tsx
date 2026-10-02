'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { FixedSizeGrid as Grid } from 'react-window'
import ColorCard from '@/components/color/ColorCard'
import { CarColor } from '@/types'
import { useDeviceDetection } from '@/hooks/useDeviceDetection'

interface VirtualColorGridProps {
  colors: CarColor[]
  favorites: string[]
  onColorSelect: (_color: CarColor) => void
  onShowInfo?: (_color: CarColor, _position?: { clientX: number; clientY: number }) => void
  onToggleFavorite: (_colorId: string) => void
  isDarkMode: boolean
  trendingIds?: Set<string>
  communityChoiceIds?: Set<string>
}

const VirtualColorGrid: React.FC<VirtualColorGridProps> = ({
  colors,
  favorites,
  onColorSelect,
  onShowInfo,
  onToggleFavorite,
  isDarkMode,
  trendingIds,
  communityChoiceIds,
}) => {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const [gridHeight, setGridHeight] = useState(600)
  const containerRef = useRef<HTMLDivElement>(null)
  const deviceInfo = useDeviceDetection()

  const isMobile = deviceInfo.isMobile || deviceInfo.screenWidth < 640

  const CARD_WIDTH = isMobile ? 150 : 270
  const CARD_HEIGHT = isMobile ? 230 : 240
  const GAP = isMobile ? 8 : 10

  const columnsCount = Math.max(1, Math.floor((containerSize.width + GAP) / (CARD_WIDTH + GAP)))
  const rowsCount = Math.ceil(colors.length / columnsCount)

  // Use visualViewport when available so the grid height tracks the
  // *visible* viewport (URL bar / bottom chrome collapse on mobile).
  // Falls back to window.innerHeight for older browsers.
  const getViewportHeight = (): number => {
    if (typeof window !== 'undefined' && window.visualViewport) {
      return window.visualViewport.height
    }
    return typeof window !== 'undefined' ? window.innerHeight : 768
  }

  useEffect(() => {
    const updateHeight = () => {
      setGridHeight(Math.max(320, getViewportHeight() - (isMobile ? 160 : 220)))
    }
    updateHeight()

    // visualViewport fires when the browser chrome (URL bar, tab bar)
    // slides in/out on mobile — resize alone misses this.
    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', updateHeight)
      window.addEventListener('resize', updateHeight)
      return () => {
        vv.removeEventListener('resize', updateHeight)
        window.removeEventListener('resize', updateHeight)
      }
    }

    window.addEventListener('resize', updateHeight)
    return () => window.removeEventListener('resize', updateHeight)
  }, [isMobile])

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setContainerSize({ width, height })
      }
    })

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [])

  const Cell = useCallback(
    ({
      columnIndex,
      rowIndex,
      style,
    }: {
      columnIndex: number
      rowIndex: number
      style: React.CSSProperties
    }) => {
      const index = rowIndex * columnsCount + columnIndex
      const color = colors[index]

      if (!color) return null

      const colorId = `${color.make}-${color.colorName}-${color.year || 'unknown'}`
      const isFavorite = favorites.includes(colorId)

      return (
        <div style={style}>
          <div
            style={{
              padding: GAP / 2,
              willChange: 'transform',
              contain: 'layout style paint',
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <ColorCard
              color={color}
              onSelect={onColorSelect}
              onShowInfo={onShowInfo}
              isFavorite={isFavorite}
              onToggleFavorite={() => onToggleFavorite(colorId)}
              isTrending={trendingIds?.has(colorId)}
              isCommunityChoice={communityChoiceIds?.has(colorId)}
              _isDarkMode={isDarkMode}
            />
          </div>
        </div>
      )
    },
    [
      colors,
      favorites,
      onColorSelect,
      onShowInfo,
      onToggleFavorite,
      isDarkMode,
      columnsCount,
      GAP,
      trendingIds,
      communityChoiceIds,
    ]
  )

  if (colors.length === 0) {
    return (
      <div className={`text-center py-8 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        No colors to display
      </div>
    )
  }

  return (
    <div ref={containerRef} className="w-full" style={{ height: `${gridHeight}px` }}>
      {containerSize.width > 0 && (
        <Grid
          columnCount={columnsCount}
          columnWidth={CARD_WIDTH + GAP}
          height={gridHeight}
          rowCount={rowsCount}
          rowHeight={CARD_HEIGHT + GAP}
          width={containerSize.width}
          overscanRowCount={isMobile ? 2 : 3}
          overscanColumnCount={isMobile ? 1 : 2}
        >
          {Cell}
        </Grid>
      )}
    </div>
  )
}

export default VirtualColorGrid
