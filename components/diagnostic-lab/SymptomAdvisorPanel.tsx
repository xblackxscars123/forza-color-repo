'use client'

import React from 'react'

interface Symptom {
  symptom: string
  fix: string
  confidence: string
}

interface SymptomAdvisorPanelProps {
  symptoms: Symptom[]
}

const CONFIDENCE_COLORS: Record<string, string> = {
  high: '#22c55e',
  medium: '#facc15',
  low: '#f97316',
}

export default function SymptomAdvisorPanel({ symptoms }: SymptomAdvisorPanelProps) {
  if (symptoms.length === 0) return null

  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">SYMPTOM ADVISOR</div>
      <div className="space-y-3">
        {symptoms.map((item, i) => (
          <div key={i} className="p-3 rounded border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-red-400">{item.symptom}</span>
              <span
                className="text-xs px-2 py-1 rounded font-bold"
                style={{
                  color: CONFIDENCE_COLORS[item.confidence] || '#facc15',
                  background: `${CONFIDENCE_COLORS[item.confidence] || '#facc15'}20`,
                }}
              >
                {item.confidence.toUpperCase()} CONFIDENCE
              </span>
            </div>
            <div className="text-xs text-white/70">
              <span className="text-white/80 font-semibold">Fix:</span> {item.fix}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
