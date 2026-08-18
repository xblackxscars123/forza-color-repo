'use client'

import React from 'react'
import { FeelAnalysis } from '@/lib/utils/diagnosticAnalysis'

interface FeelAdvisorPanelProps {
  result: FeelAnalysis
}

const FEEL_COLORS: Record<string, string> = {
  balanced: '#22c55e',
  heavy: '#f97316',
  darty: '#ef4444',
  vague: '#facc15',
  nervous: '#a855f7',
  loose: '#ef4444',
}

export default function FeelAdvisorPanel({ result }: FeelAdvisorPanelProps) {
  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">FEEL DICTIONARY</div>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl font-bold" style={{ color: FEEL_COLORS[result.feel] }}>
          {result.feel.toUpperCase()}
        </span>
        <span className="text-xs text-white/40">
          Confidence: {Math.round(result.confidence * 100)}%
        </span>
      </div>

      {result.indicators.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-white/60 mb-1">Indicators</div>
          <ul className="list-disc list-inside text-xs text-white/70 space-y-1">
            {result.indicators.map((indicator, i) => (
              <li key={i}>{indicator}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-xs text-white/60 border-t border-white/5 pt-2">
        <span className="text-white/80 font-semibold">Fix:</span> {result.fix}
      </div>
    </div>
  )
}
