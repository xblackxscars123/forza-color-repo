'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettings, type UserSettings, DEFAULT_SETTINGS } from '@/hooks/useSettings'

interface SettingsPanelProps {
  isOpen: boolean
  onClose: () => void
  isDarkMode: boolean
}

const THEME_OPTIONS: { value: UserSettings['theme']; label: string; icon: string }[] = [
  { value: 'system', label: 'System', icon: '🖥️' },
  { value: 'dark', label: 'Dark', icon: '🌙' },
  { value: 'light', label: 'Light', icon: '☀️' },
  { value: 'high-contrast', label: 'High Contrast', icon: '♿' },
]

const LAYOUT_OPTIONS: { value: UserSettings['layoutDensity']; label: string; desc: string }[] = [
  { value: 'compact', label: 'Compact', desc: 'Tight spacing, more content on screen' },
  { value: 'comfortable', label: 'Comfortable', desc: 'Balanced spacing for most screens' },
  { value: 'spacious', label: 'Spacious', desc: 'Generous padding, easy to tap' },
]

const FONT_OPTIONS: { value: UserSettings['fontSize']; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
]

export default function SettingsPanel({ isOpen, onClose, isDarkMode }: SettingsPanelProps) {
  const { settings, updateSettings, resetSettings } = useSettings()
  const [accentInput, setAccentInput] = useState(settings.accentColor)

  // Keep local accent input in sync with settings
  useEffect(() => {
    setAccentInput(settings.accentColor)
  }, [settings.accentColor])

  const handleTheme = (v: UserSettings['theme']) => updateSettings({ theme: v })
  const handleLayout = (v: UserSettings['layoutDensity']) => updateSettings({ layoutDensity: v })
  const handleFont = (v: UserSettings['fontSize']) => updateSettings({ fontSize: v })
  const handleReduceMotion = (v: boolean) => updateSettings({ reduceMotion: v })
  const handleAccentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ accentColor: e.target.value })
  }
  const handleAccentBlur = () => setAccentInput(settings.accentColor)

  const bg = isDarkMode ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-gray-200'
  const border = isDarkMode ? 'border-white/5' : 'border-gray-100'
  const inputBg = isDarkMode ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-50 border border-gray-100'
  const inputText = isDarkMode ? 'text-white' : 'text-gray-900'
  const muted = isDarkMode ? 'text-gray-400' : 'text-gray-600'
  const label = isDarkMode ? 'text-white' : 'text-gray-900'

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className={`relative w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border ${bg}`}
          >
            <div className={`p-6 border-b flex justify-between items-center ${border}`}>
              <h2 className="text-xl font-black italic tracking-tighter uppercase">
                Appearance <span className="text-blue-500">Settings</span>
              </h2>
              <button
                onClick={onClose}
                className="text-2xl opacity-50 hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Theme */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Theme</label>
                  <button
                    onClick={resetSettings}
                    className="text-[10px] font-bold underline decoration-blue-500/50 underline-offset-2 hover:text-blue-500 transition-colors"
                  >
                    Reset defaults
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {THEME_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleTheme(opt.value)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                        settings.theme === opt.value
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/30'
                          : isDarkMode
                            ? 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:border-white/30'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-black hover:border-gray-300'
                      }`}
                    >
                      <span className="text-lg">{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Accent color */}
              <section className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={accentInput}
                    onChange={e => setAccentInput(e.target.value)}
                    onBlur={handleAccentBlur}
                    className="w-10 h-10 rounded-xl border-none cursor-pointer bg-transparent p-0"
                    aria-label="Accent color picker"
                  />
                  <input
                    type="text"
                    value={accentInput}
                    onChange={handleAccentChange}
                    placeholder="#38bdf8"
                    className={`w-24 px-3 py-2 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${inputBg}`}
                    aria-label="Accent color hex"
                  />
                  <span className={`w-8 h-8 rounded-full border ${muted}`} style={{ boxShadow: `0 0 0 2px ${accentInput}` }} />
                </div>
              </section>

              {/* Layout density */}
              <section className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Layout Density
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {LAYOUT_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleLayout(opt.value)}
                      className={`px-3 py-3 rounded-xl border text-sm font-medium transition-all flex flex-col items-center gap-1 ${
                        settings.layoutDensity === opt.value
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/30'
                          : isDarkMode
                            ? 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:border-white/30'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-black hover:border-gray-300'
                      }`}
                    >
                      <span className={`text-lg ${settings.layoutDensity === opt.value ? 'text-white' : ''}`}>
                        {opt.value === 'compact' ? '▱' : opt.value === 'comfortable' ? '▭' : '▰'}
                      </span>
                      <span className="text-[10px] font-bold">{opt.label}</span>
                      <span className={`text-[9px] ${muted}`}>{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Font size */}
              <section className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50">
                  Font Size
                </label>
                <div className="flex gap-2">
                  {FONT_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleFont(opt.value)}
                      className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                        settings.fontSize === opt.value
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isDarkMode
                            ? 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-black hover:border-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Reduce motion */}
              <section className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest opacity-50">
                      Reduce Motion
                    </label>
                    <p className="text-xs {muted}">Disables animations for accessibility</p>
                  </div>
                  <button
                    onClick={() => handleReduceMotion(!settings.reduceMotion)}
                    className={`relative w-12 h-6 rounded-full p-1 transition-colors ${
                      settings.reduceMotion
                        ? 'bg-blue-600'
                        : isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow-md transition-transform ${
                        settings.reduceMotion ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </section>
            </div>

            <div className="p-4 border-t flex justify-end gap-2 {border}">
              <button
                onClick={onClose}
                className={`px-6 py-2.5 rounded-xl font-bold transition-all ${
                  isDarkMode
                    ? 'bg-white/10 text-gray-300 hover:text-white hover:bg-white/20'
                    : 'bg-gray-100 text-gray-700 hover:text-black hover:bg-gray-200'
                }`}
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
