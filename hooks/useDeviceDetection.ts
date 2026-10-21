import { useState, useEffect, useRef } from 'react'
import { DeviceInfo } from '@/types'

function detectFinePointer(): boolean {
  if (typeof window === 'undefined') return true
  // matchMedia for any-pointer:fine is the most reliable way
  const mq = window.matchMedia('(any-pointer: fine)')
  return mq.matches
}

function detectTouch(): boolean {
  if (typeof window === 'undefined') return false
  // isTouch means a touch-primary device; touchscreen laptops have a fine
  // primary pointer. isMobile/isTablet gate on !hasFinePointer, so they
  // are unaffected by this change.
  return window.matchMedia('(pointer: coarse)').matches
}

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isTouch: false,
    isLandscape: true,
    hasFinePointer: true,
    screenWidth: 1024,
    screenHeight: 768,
    screenSize: 'lg' as const,
    pixelRatio: 1,
  }))

  const lastUpdateRef = useRef<number>(0)

  useEffect(() => {
    const updateDeviceInfo = () => {
      // Throttle updates for performance (max once per 100ms)
      const now = Date.now()
      if (now - lastUpdateRef.current < 100) return
      lastUpdateRef.current = now

      const width = window.innerWidth
      const height = window.innerHeight
      const isTouch = detectTouch()
      const hasFinePointer = detectFinePointer()

      // Determine device category using width + pointer info
      // Modern tablets in landscape can be 768-1024px but have touch + coarse pointer
      const isTablet = (width >= 768 && width < 1024) || (isTouch && !hasFinePointer && width >= 600)
      const isMobile = width < 768 || (isTouch && !hasFinePointer && width < 600)
      const isDesktop = !isMobile && !isTablet

      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        isTouch,
        isLandscape: width > height,
        hasFinePointer,
        screenWidth: width,
        screenHeight: height,
        screenSize: width < 640 ? 'sm' : width < 768 ? 'md' : width < 1024 ? 'lg' : 'xl',
        pixelRatio: window.devicePixelRatio || 1,
      })
    }

    updateDeviceInfo()

    // Use passive listeners for better scroll/touch performance
    window.addEventListener('resize', updateDeviceInfo, { passive: true })
    window.addEventListener('orientationchange', updateDeviceInfo, { passive: true })

    return () => {
      window.removeEventListener('resize', updateDeviceInfo)
      window.removeEventListener('orientationchange', updateDeviceInfo)
    }
  }, [])

  return deviceInfo
}
