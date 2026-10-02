'use client'

import React, { useReducer, useEffect, useRef, useMemo } from 'react'
import { computeDiagnosticReport, classifyDriveType, classifyCarClass } from '@/lib/utils/diagnosticAnalysis'
import { formatBoostPsi } from '@/lib/utils/pressureUnits'
import { siteConfig } from '@/lib/config/site'
import PhaseAnalysisPanel from './PhaseAnalysisPanel'
import RideFrequencyPanel from './RideFrequencyPanel'
import DamperHistogramPanel from './DamperHistogramPanel'
import GearingStatsPanel from './GearingStatsPanel'
import FeelAdvisorPanel from './FeelAdvisorPanel'
import SymptomAdvisorPanel from './SymptomAdvisorPanel'
import TelemetryMap from '@/components/telemetry/TelemetryMap'

const G = 9.81

const TANK_BY_CLASS = [50, 52, 55, 58, 65, 70, 75]

function estimateBrakeTemp(prev: number[], data: any): number[] {
  const input = data.brake / 255
  const heat = input * (data.speed * 3.6) * 0.35
  const base = (prev?.[0] ?? 20) * 0.985 + heat
  return [base, base, base * 0.93, base * 0.93]
}

const initialState = {
  data: null as any,
  lapCoords: [] as number[][],
  prevLapCoords: [] as number[][],
  lapNumber: 0,
  sessionBestLap: null as number | null,
  brakeTemp: [20, 20, 20, 20] as number[],
  connected: false,
  frameBuffer: [] as any[],
}

function telemetryReducer(state: any, action: any) {
  switch (action.type) {
    case 'CONNECT':
      return { ...state, connected: true }
    case 'DISCONNECT':
      return { ...state, connected: false }
    case 'UPDATE': {
      const d = action.payload
      const lapChanged = state.data !== null && d.lapNumber > state.lapNumber

      const brakeTemp = estimateBrakeTemp(state.brakeTemp, d)

      const newCoord = [d.positionX, d.positionZ]
      const lapCoords = lapChanged ? [newCoord] : [...state.lapCoords, newCoord].slice(-8000)
      const prevLapCoords = lapChanged ? state.lapCoords : state.prevLapCoords

      const sessionBestLap =
        d.bestLap > 0
          ? state.sessionBestLap === null
            ? d.bestLap
            : Math.min(state.sessionBestLap, d.bestLap)
          : state.sessionBestLap

      const frameBuffer = [...state.frameBuffer, d].slice(-6000)

      return {
        ...state,
        data: d,
        lapCoords,
        prevLapCoords,
        lapNumber: lapChanged ? d.lapNumber : state.lapNumber,
        sessionBestLap,
        brakeTemp,
        frameBuffer,
      }
    }
    default:
      return state
  }
}

const StatCard = React.memo(function StatCard({ label, value, sub, accent }: any) {
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5" style={{ borderLeft: accent ? `3px solid ${accent}` : undefined }}>
      <div className="text-sm text-white/70">{label}</div>
      <div className="text-xl font-bold">{value}</div>
      {sub && <div className="text-xs text-white/50">{sub}</div>}
    </div>
  )
})

const RpmBar = React.memo(function RpmBar({ rpm, maxRpm }: { rpm: number; maxRpm: number }) {
  const pct = maxRpm > 0 ? (rpm / maxRpm) * 100 : 0
  const color = pct > 90 ? '#ef4444' : pct > 75 ? '#facc15' : '#22c55e'
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5" style={{ borderLeft: '3px solid #ef4444' }}>
      <div className="text-sm text-white/70">RPM</div>
      <div className="text-xl font-bold">{rpm.toFixed(0)}</div>
      <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
})

const GForcePanel = React.memo(function GForcePanel({ ax, az }: { ax: number; az: number }) {
  const lat = ax / G
  const lon = az / G
  const total = Math.sqrt(lat * lat + lon * lon)
  const cx = 40 + Math.max(-36, Math.min(36, lat * 22))
  const cy = 40 - Math.max(-36, Math.min(36, lon * 22))
  const hot = total > 1.5
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70 mb-2">G-Force</div>
      <div className="flex gap-3 items-center">
        <svg width="80" height="80" className="flex-shrink-0">
          <circle cx="40" cy="40" r="38" stroke="#444" strokeWidth="1" fill="none" />
          <circle cx="40" cy="40" r="25" stroke="#333" strokeWidth="1" fill="none" />
          <line x1="2" y1="40" x2="78" y2="40" stroke="#333" strokeWidth="1" />
          <line x1="40" y1="2" x2="40" y2="78" stroke="#333" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="6" fill={hot ? '#ef4444' : '#22c55e'} />
        </svg>
        <div className="text-xs space-y-1">
          <div>Lat: <span className={Math.abs(lat) > 1.5 ? 'text-red-400' : 'text-green-400'}>{lat.toFixed(2)}g</span></div>
          <div>Lon: <span className={Math.abs(lon) > 1.5 ? 'text-red-400' : 'text-green-400'}>{lon.toFixed(2)}g</span></div>
          <div>Total: <span className="font-bold">{total.toFixed(2)}g</span></div>
        </div>
      </div>
    </div>
  )
})

const TirePanel = React.memo(function TirePanel({ tireTemp, tireWear, tireSlipRatio, brakeTemp }: any) {
  const tempColor = (t: number) => {
    if (t < 70) return '#60a5fa'
    if (t < 90) return '#22c55e'
    if (t < 105) return '#facc15'
    return '#ef4444'
  }
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70 mb-2">Tires</div>
      <div className="grid grid-cols-2 gap-2">
        {['FL', 'FR', 'RL', 'RR'].map((l, i) => (
          <div key={l} className="text-xs space-y-1 p-2 rounded bg-black/20">
            <div className="flex justify-between font-bold">
              <span>{l}</span>
              <span style={{ color: tempColor(tireTemp[i]) }}>{tireTemp[i].toFixed(0)}°C</span>
            </div>
            <div className="w-full bg-gray-700 rounded h-1">
              <div className="h-1 rounded" style={{ width: `${Math.min(100, (tireTemp[i] - 40) / 80 * 100)}%`, background: tempColor(tireTemp[i]) }} />
            </div>
            <div className="flex justify-between text-white/55">
              <span>Wear</span>
              <span className={((tireWear?.[i] ?? 1) * 100) < 30 ? 'text-red-400' : ''}>{((tireWear?.[i] ?? 1) * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between text-white/55">
              <span>Slip</span>
              <span className={Math.abs(tireSlipRatio[i]) > 0.5 ? 'text-orange-400' : ''}>{tireSlipRatio[i].toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white/55">
              <span>Brk°</span>
              <span className={brakeTemp[i] > 400 ? 'text-red-400' : brakeTemp[i] > 200 ? 'text-yellow-400' : ''}>{brakeTemp[i].toFixed(0)}°C</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

const formatTime = (s: number) => {
  if (!s || s === 0) return '--:--'
  const mins = Math.floor(s / 60)
  const secs = (s % 60).toFixed(3)
  return `${mins}:${secs.padStart(6, '0')}`
}

const DiagnosticLabDashboard = () => {
  const [state, dispatch] = useReducer(telemetryReducer, initialState)
  const pendingRaf = useRef<number | null>(null)
  const latestData = useRef(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const wsUrl = siteConfig.telemetryWsUrl

    const connect = () => {
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        dispatch({ type: 'CONNECT' })
        if (reconnectTimer.current) {
          clearTimeout(reconnectTimer.current)
          reconnectTimer.current = null
        }
      }

      ws.onclose = () => {
        dispatch({ type: 'DISCONNECT' })
        // Auto-reconnect after 3s
        if (!reconnectTimer.current) {
          reconnectTimer.current = setTimeout(connect, 3000)
        }
      }

      ws.onerror = () => {
        ws.close() // triggers onclose → reconnect
      }

      ws.onmessage = event => {
        try {
          latestData.current = JSON.parse(event.data)
        } catch (e) {
          // Ignore non-JSON frames (binary Forza data)
          return
        }
        if (!pendingRaf.current) {
          pendingRaf.current = requestAnimationFrame(() => {
            if (latestData.current) dispatch({ type: 'UPDATE', payload: latestData.current })
            pendingRaf.current = null
          })
        }
      }
    }

    connect()

    // Reconnect when tab becomes visible again
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && wsRef.current?.readyState !== WebSocket.OPEN) {
        if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
        reconnectTimer.current = setTimeout(connect, 500)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      if (pendingRaf.current) cancelAnimationFrame(pendingRaf.current)
      if (wsRef.current) wsRef.current.close()
    }
  }, [])

  const { data, connected, brakeTemp, lapCoords, prevLapCoords, sessionBestLap, frameBuffer } = state

  const diagnosticReport = useMemo(() => {
    if (!frameBuffer || frameBuffer.length === 0) return null
    return computeDiagnosticReport(frameBuffer)
  }, [frameBuffer.length])

  if (!data) {
    return (
      <div className="p-4 rounded-lg bg-[#0B0D12] text-white border border-white/5">
        <div className="flex items-center gap-2 mb-4">
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span>Forza Telemetry {connected ? 'Connected — waiting for race data…' : 'Disconnected'}</span>
        </div>
        <p className="text-white/50 text-sm">Start a race in Forza Horizon 6 to see live diagnostic analysis.</p>
      </div>
    )
  }

  const speedKph = data.speed * 3.6
  const gearLabel = data.gear === 0 ? 'R' : data.gear === 1 ? 'N' : data.gear - 1
  const driveType = classifyDriveType(data.drivetrainType)
  const carClass = classifyCarClass(data.carClass)

  return (
    <div className="p-4 rounded-lg bg-[#0B0D12] text-white space-y-4 border border-white/5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-mono">LIVE DIAGNOSTICS</span>
        </div>
        <div className="text-xs text-white/40 font-mono">
          Lap {data.lapNumber} · P{data.racePosition} · {data.currentRaceTime?.toFixed(0)}s · {driveType} · {carClass}
        </div>
      </div>

      {/* Row 1: Core vitals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Speed" value={`${speedKph.toFixed(0)} km/h`} sub={`${data.speed.toFixed(1)} m/s`} accent="#22c55e" />
        <RpmBar rpm={data.currentEngineRpm} maxRpm={data.engineMaxRpm} />
        <StatCard label="Gear" value={gearLabel} accent="#a78bfa" />
        <StatCard label="Throttle" value={`${((data.throttle / 255) * 100).toFixed(0)}%`} sub={`Brake: ${((data.brake / 255) * 100).toFixed(0)}%`} accent="#fb923c" />
      </div>

      {/* Row 2: G-Force · Boost · Fuel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <GForcePanel ax={data.accelerationX} az={data.accelerationZ} />
        <BoostGauge boost={data.boost} />
        <FuelPanel fuel={data.fuel} carClass={data.carClass} />
      </div>

      {/* Row 3: Tire panel */}
      <TirePanel
        tireTemp={data.tireTemp}
        tireWear={data.tireWear}
        tireSlipRatio={data.tireSlipRatio}
        brakeTemp={brakeTemp}
      />

      {/* Row 4: Lap times · Delta · Brake Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
          <div className="text-sm text-white/70 mb-2">Lap Times</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-white/55">Current</span>    <span>{formatTime(data.currentLap)}</span></div>
            <div className="flex justify-between"><span className="text-white/55">Best (all-time)</span><span className="text-yellow-400">{formatTime(data.bestLap)}</span></div>
            <div className="flex justify-between"><span className="text-white/55">Session best</span><span className="text-green-400">{formatTime(sessionBestLap)}</span></div>
            <div className="flex justify-between"><span className="text-white/55">Last</span>       <span>{formatTime(data.lastLap)}</span></div>
          </div>
        </div>
        <LapDelta currentLap={data.currentLap} bestLap={data.bestLap} sessionBestLap={sessionBestLap} />
        <BrakeAnalysis brake={data.brake} brakeTemp={brakeTemp} tireSlipRatio={data.tireSlipRatio} />
      </div>

      {/* Row 5: Suspension travel */}
      <SuspensionPanel
        normalized={data.suspensionTravelNormalized}
        meters={data.suspensionTravelMeters}
      />

      {/* Advanced Diagnostic Analysis */}
      {diagnosticReport && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
            <span className="text-sm font-mono text-purple-400">DIAGNOSTIC ANALYSIS</span>
          </div>

          {/* Phase Analysis */}
          {diagnosticReport.phases.length > 0 && (
            <PhaseAnalysisPanel phases={diagnosticReport.phases} />
          )}

          {/* Ride Frequency */}
          {diagnosticReport.rideFrequency && (
            <RideFrequencyPanel result={diagnosticReport.rideFrequency} />
          )}

          {/* Damper Histogram */}
          {diagnosticReport.damperHistogram && (
            <DamperHistogramPanel result={diagnosticReport.damperHistogram} />
          )}

          {/* Gearing Stats */}
          {diagnosticReport.gearingStats && (
            <GearingStatsPanel result={diagnosticReport.gearingStats} />
          )}

          {/* Feel Advisor */}
          {diagnosticReport.feelAnalysis && (
            <FeelAdvisorPanel result={diagnosticReport.feelAnalysis} />
          )}

          {/* Symptom Advisor */}
          {diagnosticReport.symptoms.length > 0 && (
            <SymptomAdvisorPanel symptoms={diagnosticReport.symptoms} />
          )}
        </div>
      )}

      {/* Live map trace */}
      {lapCoords.length > 5 && (
        <TelemetryMap lapCoords={lapCoords} prevLapCoords={prevLapCoords} />
      )}
    </div>
  )
}

const LapDelta = React.memo(function LapDelta({ currentLap, bestLap, sessionBestLap }: any) {
  if (!currentLap || currentLap <= 0) return null
  const delta = bestLap > 0 ? currentLap - bestLap : null
  const sdelta = sessionBestLap ? currentLap - sessionBestLap : null
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70 mb-1">Lap Delta</div>
      {delta !== null ? (
        <div className={`text-xl font-bold ${delta > 0 ? 'text-red-400' : 'text-green-400'}`}>
          {delta > 0 ? '+' : ''}{delta.toFixed(3)}s <span className="text-xs text-white/50">vs best</span>
        </div>
      ) : (
        <div className="text-lg text-white/40">--</div>
      )}
      {sdelta !== null && (
        <div className={`text-sm mt-1 ${sdelta > 0 ? 'text-orange-400' : 'text-green-400'}`}>
          {sdelta > 0 ? '+' : ''}{sdelta.toFixed(3)}s vs session best
        </div>
      )}
    </div>
  )
})

const BrakeAnalysis = React.memo(function BrakeAnalysis({ brake, brakeTemp, tireSlipRatio }: any) {
  const pct = ((brake / 255) * 100).toFixed(0)
  const lockup = brake > 100 && (Math.abs(tireSlipRatio[2]) > 0.8 || Math.abs(tireSlipRatio[3]) > 0.8)
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70 mb-1">Brake Analysis</div>
      <div className="flex justify-between text-xs mb-1">
        <span>Input {pct}%</span>
        {lockup && <span className="text-red-400 font-bold animate-pulse">LOCKUP</span>}
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3">
        <div className="bg-red-500 h-3 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-1 mt-2 text-xs text-white/55">
        <div>Front: {((brakeTemp[0] + brakeTemp[1]) / 2).toFixed(0)}°C</div>
        <div>Rear: {((brakeTemp[2] + brakeTemp[3]) / 2).toFixed(0)}°C</div>
      </div>
    </div>
  )
})

const SuspensionPanel = React.memo(function SuspensionPanel({ normalized, meters }: { normalized: number[]; meters: number[] }) {
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70 mb-2">Suspension Travel</div>
      <div className="grid grid-cols-4 gap-2">
        {['FL', 'FR', 'RL', 'RR'].map((l, i) => (
          <div key={l} className="text-center text-xs">
            <div className="text-white/60 mb-1">{l}</div>
            <div className="h-14 bg-gray-800 rounded relative overflow-hidden mx-auto w-6">
              <div
                className="absolute bottom-0 w-full bg-blue-500 transition-all"
                style={{ height: `${(normalized?.[i] ?? 0) * 100}%` }}
              />
            </div>
            <div className="mt-1">{((meters?.[i] ?? 0) * 100).toFixed(0)}mm</div>
          </div>
        ))}
      </div>
    </div>
  )
})

const BoostGauge = React.memo(function BoostGauge({ boost }: { boost: number }) {
  const psi = formatBoostPsi(boost)
  const pct = Math.min(100, Math.max(0, (boost + 0.2) / 2.0 * 100))
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70">Boost</div>
      <div className="text-xl font-bold">{psi} PSI</div>
      <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
        <div className="bg-blue-400 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-xs text-white/40 mt-1">{boost.toFixed(3)} bar</div>
    </div>
  )
})

const FuelPanel = React.memo(function FuelPanel({ fuel, carClass }: { fuel: number; carClass: number }) {
  const tankL = TANK_BY_CLASS[carClass] ?? 60
  const fuelL = (fuel * tankL).toFixed(1)
  const pct = (fuel * 100).toFixed(1)
  const barColor = fuel < 0.15 ? '#ef4444' : fuel < 0.30 ? '#facc15' : '#22c55e'
  return (
    <div className="p-3 rounded bg-[#0B0D12] border border-white/5">
      <div className="text-sm text-white/70">Fuel</div>
      <div className={`text-xl font-bold ${fuel < 0.15 ? 'text-red-400 animate-pulse' : ''}`}>{pct}%</div>
      <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
        <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
      </div>
      <div className="text-xs text-white/40 mt-1">{fuelL}L / {tankL}L (est.)</div>
    </div>
  )
})

export default DiagnosticLabDashboard
