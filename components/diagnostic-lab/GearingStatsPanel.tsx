'use client'

import React from 'react'
import { GearingStats } from '@/lib/utils/diagnosticAnalysis'

interface GearingStatsPanelProps {
  result: GearingStats
}

export default function GearingStatsPanel({ result }: GearingStatsPanelProps) {
  const getRpmColor = (pct: number) => {
    if (pct < 0.4) return '#ef4444'
    if (pct < 0.7) return '#facc15'
    if (pct < 0.9) return '#22c55e'
    return '#ef4444'
  }

  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">GEARING ANALYSIS</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Top Gear RPM %</div>
          <div className="text-lg font-bold font-mono" style={{ color: getRpmColor(result.topGearMaxRpmPct) }}>
            {(result.topGearMaxRpmPct * 100).toFixed(0)}%
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Upshift RPM %</div>
          <div className="text-lg font-bold font-mono" style={{ color: getRpmColor(result.upshiftRpmFraction) }}>
            {(result.upshiftRpmFraction * 100).toFixed(0)}%
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Below Powerband</div>
          <div className={`text-lg font-bold ${result.onThrottleBelowPowerbandPct > 50 ? 'text-red-400' : 'text-green-400'}`}>
            {result.onThrottleBelowPowerbandPct.toFixed(0)}%
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Flags</div>
          <div className="flex gap-1 justify-center">
            {result.shortShift && (
              <span className="px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 text-xs font-bold">SHORT</span>
            )}
            {result.lugging && (
              <span className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">LUG</span>
            )}
            {!result.shortShift && !result.lugging && (
              <span className="px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-bold">OK</span>
            )}
          </div>
        </div>
      </div>
      <div className="text-xs text-white/60 border-t border-white/5 pt-2">
        {result.recommendation}
      </div>
    </div>
  )
}
