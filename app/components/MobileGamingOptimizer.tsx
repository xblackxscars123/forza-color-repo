'use client'

import { useEffect, useRef } from 'react'

interface DeviceInfo {
  isMobile?: boolean
  isTablet?: boolean
  isDesktop?: boolean
  isTouch?: boolean
}

interface MobileGamingOptimizerProps {
  deviceInfo?: DeviceInfo
}

const STYLE_ID = 'mobile-gaming-styles'

/**
 * Mobile Gaming Performance Optimizer
 * Detects touch-capable devices and applies runtime optimizations:
 * - Reduces animations and transitions on touch devices
 * - Prevents double-tap zoom on gaming interactions
 * - Enables hardware acceleration consistently
 * - Self-cleaning on unmount
 */
export default function MobileGamingOptimizer({ deviceInfo }: MobileGamingOptimizerProps) {
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const isTouch = deviceInfo?.isTouch ?? (
      'ontouchstart' in window || navigator.maxTouchPoints > 0
    )
    const isMobile = deviceInfo?.isMobile ?? window.innerWidth < 768

    // Skip on non-touch desktop — no optimizations needed
    if (!isTouch && !isMobile) return

    const docEl = document.documentElement
    const body = document.body

    // Mark touch device on root for CSS hooks
    docEl.classList.add('touch-device')

    // Gaming-specific mobile optimizations
    const optimizations: Array<() => void> = []

    // 1. Reduce animation & transition durations for responsiveness
    const applyReducedMotion = () => {
      docEl.style.setProperty('--animation-duration', isMobile ? '0.12s' : '0.18s')
      docEl.style.setProperty('--transition-duration', isMobile ? '0.08s' : '0.12s')
    }
    applyReducedMotion()
    optimizations.push(() => {
      docEl.style.removeProperty('--animation-duration')
      docEl.style.removeProperty('--transition-duration')
    })

    // 2. Optimize touch interactions — enable manipulation, disable callout
    // NOTE: we do NOT set touch-action on <body> — it can break nested
    // scrollable regions (grids, modals) on iOS Safari / Chrome.
    const applyTouchOptimizations = () => {
      body.style.userSelect = 'text'
      ;(body.style as any).webkitUserSelect = 'text'
      ;(body.style as any).webkitTouchCallout = 'default'
      ;(body.style as any).webkitTapHighlightColor = 'rgba(0,0,0,0.1)'
    }
    applyTouchOptimizations()
    optimizations.push(() => {
      body.style.userSelect = ''
      ;(body.style as any).webkitUserSelect = ''
      ;(body.style as any).webkitTouchCallout = ''
      ;(body.style as any).webkitTapHighlightColor = ''
    })

    // 3. Prevent zoom on viewport for gaming experience
    const viewport = document.querySelector('meta[name="viewport"]')
    const originalContent = viewport?.getAttribute('content') ?? ''
    if (viewport && isTouch) {
      viewport.setAttribute(
        'content',
        'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
      )
      optimizations.push(() => {
        viewport.setAttribute('content', originalContent || 'width=device-width, initial-scale=1')
      })
    }

    // 4. Enable hardware acceleration
    const applyHwAccel = () => {
      body.style.transform = 'translateZ(0)'
      body.style.backfaceVisibility = 'hidden'
      body.style.perspective = '1000px'
      ;(body.style as any).webkitOverflowScrolling = 'touch'
    }
    applyHwAccel()
    optimizations.push(() => {
      body.style.transform = ''
      body.style.backfaceVisibility = ''
      body.style.perspective = ''
      ;(body.style as any).webkitOverflowScrolling = ''
    })

    // 5. Inject gaming-specific CSS
    const injectGamingStyles = () => {
      if (document.getElementById(STYLE_ID)) return

      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = `
        /* ── Touch / Gaming optimizations ── */
        .touch-device .color-card {
          will-change: transform;
          transform: translateZ(0);
        }
        .touch-device .virtual-grid {
          contain: layout style paint;
        }
        .touch-device .gaming-button {
          touch-action: manipulation;
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        .touch-device .animate-fade-in,
        .touch-device .animate-slide-up,
        .touch-device .animate-scale-in {
          animation-duration: 0.15s !important;
        }
        .touch-device .scroll-container {
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: auto;
        }
        /* Shrink grid density on very small touch screens */
        @media (max-width: 480px) and (orientation: portrait) {
          .touch-device .color-grid {
            grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
            gap: 4px;
          }
        }
        @media (max-width: 768px) and (orientation: landscape) {
          .touch-device .color-grid {
            grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
            gap: 3px;
          }
        }
        /* Reduce backdrop-filter on mobile for GPU perf */
        .touch-device .bamboo-surface-dark,
        .touch-device .bamboo-surface {
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
        /* Larger touch targets on small screens */
        @media (pointer: coarse) {
          .touch-device .color-card button,
          .touch-device .bamboo-button {
            min-height: 48px;
            min-width: 48px;
          }
        }
      `
      document.head.appendChild(style)
    }
    injectGamingStyles()
    optimizations.push(() => {
      const el = document.getElementById(STYLE_ID)
      if (el) el.remove()
    })

    // 6. Pause animations when tab hidden
    const handleVisibilityChange = () => {
      body.classList.toggle('paused', document.hidden)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    optimizations.push(() => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    })

    // Store combined cleanup
    cleanupRef.current = () => {
      docEl.classList.remove('touch-device')
      for (const cleanup of optimizations) {
        cleanup()
      }
    }

    return () => {
      cleanupRef.current?.()
      cleanupRef.current = null
    }
  }, [deviceInfo])

  return null
}
