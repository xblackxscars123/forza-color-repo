'use client'

import React from 'react'
import { RideFrequencyResult } from '@/lib/utils/diagnosticAnalysis'

interface RideFrequencyPanelProps {
  result: RideFrequencyResult
}

export default function RideFrequencyPanel({ result }: RideFrequencyPanelProps) {
  const getHzColor = (hz: number) => {
    if (hz < 1.0) return '#f97316'
    if (hz < 1.5) return '#22c55e'
    if (hz < 2.0) return '#facc15'
    if (hz < 3.0) return '#f97316'
    return '#ef4444'
  }

  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">RIDE FREQUENCY</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Front</div>
          <div className="text-2xl font-bold" style={{ color: getHzColor(result.frontHz) }}>
            {result.frontHz.toFixed(2)} Hz
          </div>
          <div className="text-xs text-white/40 mt-1">Target: {result.targetBand}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Bias</div>
          <div className={`text-lg font-bold ${result.freqBias === 'balanced' ? 'text-green-400' : 'text-yellow-400'}`}>
            {result.freqBias.replace('-', ' ').toUpperCase()}
          </div>
          <div className="text-xs text-white/40 mt-1">
            Rear ~10-20% above front ideal
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-white/60 mb-1">Rear</div>
          <div className="text-2xl font-bold" style={{ color: getHzColor(result.rearHz) }}>
            {result.rearHz.toFixed(2)} Hz
          </div>
          <div className="text-xs text-white/40 mt-1">Target: {result.targetBand}</div>
        </div>
      </div>
      <div className="mt-3 text-xs text-white/60 border-t border-white/5 pt-2">
        {result.recommendation}
      </div>
    </div>
  )
}
