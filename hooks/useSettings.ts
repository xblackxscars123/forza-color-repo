import React from 'react'

// User appearance/preferences settings persisted to localStorage.
export type ThemeMode = 'dark' | 'light' | 'system' | 'high-contrast'
export type LayoutDensity = 'compact' | 'comfortable' | 'spacious'
export type FontSize = 'sm' | 'md' | 'lg'

export interface UserSettings {
  theme: ThemeMode
  accentColor: string
  layoutDensity: LayoutDensity
  fontSize: FontSize
  reduceMotion: boolean
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  accentColor: '#38bdf8',
  layoutDensity: 'comfortable',
  fontSize: 'md',
  reduceMotion: false,
}

const SETTINGS_KEY = 'forza-settings'

function getStoredSettings(): Partial<UserSettings> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Partial<UserSettings>
  } catch {
    return null
  }
}

export function useSettings() {
  const [settings, setSettings] = React.useState<UserSettings>(DEFAULT_SETTINGS)
  const [initialized, setInitialized] = React.useState(false)

  React.useEffect(() => {
    const stored = getStoredSettings()
    const next: UserSettings = { ...DEFAULT_SETTINGS, ...stored }
    setSettings(next)
    applySettingsToDOM(next)
    setInitialized(true)
  }, [])

  const updateSettings = React.useCallback((next: Partial<UserSettings>) => {
    const merged = { ...settings, ...next }
    setSettings(merged)
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged))
    } catch {
      // localStorage unavailable — ignore
    }
    applySettingsToDOM(merged)
  }, [settings])

  const resetSettings = React.useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    try {
      localStorage.removeItem(SETTINGS_KEY)
    } catch {
      // ignore
    }
    applySettingsToDOM(DEFAULT_SETTINGS)
  }, [])

  return { settings, updateSettings, resetSettings, initialized }
}

function applySettingsToDOM(s: UserSettings) {
  if (typeof document === 'undefined') return

  const root = document.documentElement

  // Theme class
  root.classList.remove('dark', 'light', 'system', 'high-contrast')
  if (s.theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.add(prefersDark ? 'dark' : 'light')
  } else {
    root.classList.add(s.theme === 'high-contrast' ? 'dark' : s.theme)
    if (s.theme === 'high-contrast') root.classList.add('high-contrast')
  }

  // Accent color
  root.style.setProperty('--user-accent', s.accentColor)

  // Layout density
  root.classList.remove('layout-compact', 'layout-comfortable', 'layout-spacious')
  root.classList.add(`layout-${s.layoutDensity}`)

  // Font size
  root.classList.remove('font-sm', 'font-md', 'font-lg')
  root.classList.add(`font-${s.fontSize}`)

  // Reduce motion
  if (s.reduceMotion) {
    root.classList.add('reduce-motion')
  } else {
    root.classList.remove('reduce-motion')
  }
}
