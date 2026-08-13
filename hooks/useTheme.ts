'use client'

import { useState, useEffect, useCallback } from 'react'

/** Key used to persist the user's night/day preference in localStorage. */
const THEME_KEY = 'theme'
export type ThemeMode = 'dark' | 'light'

/**
 * Reads the persisted theme preference, or falls back to the OS
 * `prefers-color-scheme` media query when nothing has been stored yet.
 * Returns `null` during SSR (window is unavailable).
 */
function getStoredIsDark(): boolean | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'dark') return true
    if (stored === 'light') return false
  } catch {
    // localStorage may be unavailable in strict privacy modes — ignore.
  }
  return null
}

/** Toggles the `.dark` class on the document element. This is what drives the
 *  Tailwind `dark:` variants and the CSS-variable overrides in globals.css. */
function applyDarkClass(dark: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', dark)
}

/** The persisted theme preference as a ThemeMode (or resolved OS default). */
function resolveThemeMode(): ThemeMode {
  const stored = getStoredIsDark()
  if (stored !== null) return stored ? 'dark' : 'light'
  // No preference stored — honour the OS colour-scheme.
  if (typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'dark'
}

export interface UseThemeReturn {
  isDarkMode: boolean
  theme: ThemeMode
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
}

/**
 * Centralised night/day (dark/light) mode management.
 *
 * Replaces the duplicated `useState(true)` + `localStorage.getItem('theme')`
 * blocks that previously lived in every page. Guarantees that:
 *
 *  - the `.dark` class is kept in lock-step with the React state (so Tailwind
 *    `dark:` variants and the `--bamboo-*` CSS variables switch together), and
 *  - the user's choice is persisted to `localStorage` so it survives reloads.
 *
 * SSR renders in dark mode (matching the project's historical default); the
 * real preference is applied once the component mounts.
 */
export function useTheme(): UseThemeReturn {
  const [theme, setTheme] = useState<ThemeMode>('dark')
  const [hasInitialized, setHasInitialized] = useState(false)
  const isDarkMode = theme === 'dark'

  // On mount, read the persisted preference (or OS default) once and sync the
  // DOM class. This is what fixes previously-broken initial renders where the
  // `.dark` class was never applied.
  useEffect(() => {
    const initial = resolveThemeMode()
    localStorage.setItem(THEME_KEY, initial)
    applyDarkClass(initial === 'dark')
    setTheme(initial)
    setHasInitialized(true)
  }, [])

  // Keep the `.dark` class and localStorage in sync for every state change,
  // including manual toggles. Skipped until init has completed so the mount
  // effect above (which may differ from the SSR default) is never overwritten.
  useEffect(() => {
    if (!hasInitialized) return
    applyDarkClass(isDarkMode)
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light')
  }, [isDarkMode, hasInitialized])

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setTheme(mode)
  }, [])

  return { isDarkMode, theme, toggleTheme, setTheme: setThemeMode }
}
