'use client'

import React from 'react'
import { PhaseStats } from '@/lib/utils/diagnosticAnalysis'

interface PhaseAnalysisPanelProps {
  phases: PhaseStats[]
}

const PHASE_COLORS = {
  entry: '#f97316',
  mid: '#22c55e',
  exit: '#3b82f6',
  straight: '#94a3b8',
}

const PHASE_LABELS = {
  entry: 'Entry',
  mid: 'Mid-Corner',
  exit: 'Exit',
  straight: 'Straight',
}

export default function PhaseAnalysisPanel({ phases }: PhaseAnalysisPanelProps) {
  return (
    <div className="p-4 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm font-mono text-purple-400 mb-3">PHASE-SEGMENTED ANALYSIS</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {phases.map((phase) => (
          <div key={phase.phase} className="p-3 rounded border border-white/5" style={{ borderLeft: `3px solid ${PHASE_COLORS[phase.phase]}` }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold" style={{ color: PHASE_COLORS[phase.phase] }}>
                {PHASE_LABELS[phase.phase]}
              </span>
              <span className="text-xs text-white/40">{phase.frames} frames</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/60">Speed</span>
                <span className="font-mono">{phase.avgSpeed.toFixed(0)} km/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Throttle</span>
                <span className="font-mono">{(phase.avgThrottle * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Brake</span>
                <span className="font-mono">{(phase.avgBrake * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Steer</span>
                <span className="font-mono">{phase.avgSteer.toFixed(0)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Lat G</span>
                <span className={`font-mono ${phase.maxLatG > 1.5 ? 'text-red-400' : 'text-green-400'}`}>
                  {phase.avgLatG.toFixed(2)}g (max {phase.maxLatG.toFixed(2)}g)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Long G</span>
                <span className="font-mono">{phase.avgLongG.toFixed(2)}g</span>
              </div>

              <div className="pt-2 border-t border-white/5">
                <div className="text-white/60 mb-1">Tire Temps</div>
                <div className="grid grid-cols-4 gap-1">
                  {['FL', 'FR', 'RL', 'RR'].map((l, i) => (
                    <div key={l} className="text-center">
                      <div className="text-white/40">{l}</div>
                      <div className="font-mono">{phase.avgTireTemp[i].toFixed(0)}°C</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/5">
                <div className="text-white/60 mb-1">Balance</div>
                <div className="flex gap-2">
                  {phase.understeer && (
                    <span className="px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 text-xs font-bold">UNDERSTEER</span>
                  )}
                  {phase.oversteer && (
                    <span className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">OVERSTEER</span>
                  )}
                  {!phase.understeer && !phase.oversteer && (
                    <span className="px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-bold">BALANCED</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
