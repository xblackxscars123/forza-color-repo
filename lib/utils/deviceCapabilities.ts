/**
 * deviceCapabilities.ts — device capability detection for heavy UI features.
 *
 * Used to decide whether to mount animated/moving backgrounds. These are
 * expensive (video decode, GPU compositing, continuous animations), so we
 * only enable them on hardware that comfortably handles them:
 *
 *   - Desktops / laptops (incl. Macs) — fine pointer, no touch
 *   - Tablets — touch devices at tablet sizes
 *   - Any device running Android 12+ (API 31+) — enough GPU headroom
 *
 * Everything else (older/smaller phones, low-end devices) gets a light,
 * static background instead.
 */

export function getAndroidVersion(): number | null {
  if (typeof window === 'undefined') return null

  // Modern Chrome/Edge expose structured UA data (client hints)
  const uaData = (navigator as unknown as {
    userAgentData?: { platform?: string; platformVersion?: string }
  }).userAgentData

  if (uaData?.platform === 'Android' && uaData.platformVersion) {
    const major = parseInt(String(uaData.platformVersion).split('.')[0], 10)
    if (!Number.isNaN(major)) return major
  }

  // Fallback: parse the classic user agent string
  const match = navigator.userAgent.match(/Android\s+(\d+)/i)
  if (match) {
    const major = parseInt(match[1], 10)
    if (!Number.isNaN(major)) return major
  }

  return null
}

/**
 * Whether the current device should mount animated/moving backgrounds.
 * Always returns `false` during SSR (no window) — components call this
 * from an effect after mount.
 */
export function supportsAnimatedBackgrounds(): boolean {
  if (typeof window === 'undefined') return false

  const width = window.innerWidth
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  const hasFinePointer = window.matchMedia('(any-pointer: fine)').matches

  // 1. Desktops / laptops — fine pointer without touch (computers & Macs)
  if (hasFinePointer && !isTouch) return true

  // 2. Tablets — touch devices at tablet sizes (incl. iPads / Android tablets)
  if (isTouch && !hasFinePointer && width >= 600) return true

  // 3. Android 12+ — any form factor with enough GPU headroom
  const androidVersion = getAndroidVersion()
  if (androidVersion !== null && androidVersion >= 12) return true

  // 4. High-end phones — touch primary, small screen, high pixel density
  // (incl. high-end iPhones that are excluded by the tablet/desktop rules)
  if (isTouch && width >= 390 && window.devicePixelRatio >= 2) return true

  return false
}