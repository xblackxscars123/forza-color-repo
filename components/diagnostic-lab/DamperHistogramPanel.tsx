'use client'

import React from 'react'
import { DamperHistogram } from '@/lib/utils/diagnosticAnalysis'

interface DamperHistogramPanelProps {
  result: DamperHistogram
}

export default function DamperHistogramPanel({ result }: DamperHistogramPanelProps) {
  const getAsymmetryColor = (val: number) => {
    if (val < 0.2) return '#22c55e'
    if (val < 0.4) return '#facc15'
    return '#ef4444'
  }

  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">DAMPER HISTOGRAM</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Front Comp</div>
          <div className="text-lg font-bold font-mono">{result.frontCompressionRatio.toFixed(2)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Front Reb</div>
          <div className="text-lg font-bold font-mono">{result.frontReboundRatio.toFixed(2)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Rear Comp</div>
          <div className="text-lg font-bold font-mono">{result.rearCompressionRatio.toFixed(2)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Rear Reb</div>
          <div className="text-lg font-bold font-mono">{result.rearReboundRatio.toFixed(2)}</div>
        </div>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-white/60">Asymmetry:</span>
        <span className="text-sm font-bold" style={{ color: getAsymmetryColor(result.asymmetry) }}>
          {result.asymmetry.toFixed(2)}
        </span>
      </div>
      <div className="text-xs text-white/60 border-t border-white/5 pt-2">
        {result.recommendation}
      </div>
    </div>
  )
}
