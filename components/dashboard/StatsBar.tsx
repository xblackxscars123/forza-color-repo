'use client'

import React, { useState, useEffect } from 'react'

interface SummaryStats {
  totalLikedColors: number
  totalLongPreviewColors: number
  colorsGleanedWithoutLiking: number
}

export default function StatsBar() {
  const [stats, setStats] = useState<SummaryStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats/summary', { cache: 'no-store' })
        if (!res.ok) throw new Error('Failed to fetch stats')
        const data: SummaryStats = await res.json()
        if (!cancelled) {
          setStats(data)
          setLoading(false)
        }
      } catch {
        if (!cancelled) setLoading(false)
      }
    }

    fetchStats()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 rounded-xl bg-gray-200/50 animate-pulse" />
        ))}
      </div>
    )
  }

  if (!stats) return null

  const items = [
    { label: 'Liked Colors', value: stats.totalLikedColors.toLocaleString(), icon: '❤️' },
    { label: 'Long Previews', value: stats.totalLongPreviewColors.toLocaleString(), icon: '👁️' },
    { label: 'Gleaned Colors', value: stats.colorsGleanedWithoutLiking.toLocaleString(), icon: '🕵️' },
  ]

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {items.map(item => (
        <div
          key={item.label}
          className="rounded-xl border p-3 flex flex-col items-center justify-center gap-1 transition-colors"
          style={{
            background: 'linear-gradient(135deg, rgba(245,241,230,0.6) 0%, rgba(239,231,213,0.4) 100%)',
            borderColor: 'rgba(122,162,75,0.35)',
            boxShadow: '0 10px 22px rgba(0,0,0,0.08)',
          }}
        >
          <span className="text-lg">{item.icon}</span>
          <span className="text-xl font-bold font-heading" style={{ color: 'var(--bamboo-stalk)' }}>
            {item.value}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
