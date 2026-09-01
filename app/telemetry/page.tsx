'use client'

import { useState, useEffect, useCallback } from 'react'
import TelemetryDashboard from '@/components/telemetry/TelemetryDashboard'
import TokyoBackground from '@/components/backgrounds/TokyoBackground'
import { getSecureAssetUrl } from '@/lib/utils/assetProtection'
import { useTheme } from '@/hooks/useTheme'
import { Download } from 'lucide-react'

type PortCheckStatus = 'idle' | 'checking' | 'open' | 'closed'

import ClientOnly from '@/components/system/ClientOnly'

export default function TelemetryPage() {
  return <ClientOnly>
    <TelemetryPageInner />
  </ClientOnly>
}

function TelemetryPageInner() {
  const { isDarkMode } = useTheme()
  const [portStatus, setPortStatus] = useState<PortCheckStatus>('idle')
  const [bridgeStatus, setBridgeStatus] = useState<'checking' | 'running' | 'stopped'>('checking')
  const [bridgeVersion, setBridgeVersion] = useState<string | null>(null)
  const [downloadReady, setDownloadReady] = useState(false)
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<any>(null)
  const [analysisType, setAnalysisType] = useState<'summary' | 'build' | 'coach'>('summary')
  const [loading, setLoading] = useState(false)

  const checkBridgeStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/bridge/status')
      if (res.ok) {
        const data = await res.json()
        setBridgeVersion(data.version)
        setDownloadReady(data.available)
      }
    } catch {
      setDownloadReady(false)
    }
  }, [])

  const checkBridgePort = useCallback(() => {
    if (bridgeStatus === 'running') return; // Skip if already confirmed running
    setPortStatus('checking')
    const ws = new WebSocket('ws://localhost:8080')
    const timer = setTimeout(() => {
      ws.close()
      setPortStatus('closed')
      setBridgeStatus('stopped')
    }, 4000)
    ws.onopen = () => {
      clearTimeout(timer)
      ws.close()
      setPortStatus('open')
      setBridgeStatus('running')
    }
    ws.onerror = () => {
      clearTimeout(timer)
      setPortStatus('closed')
      setBridgeStatus('stopped')
    }
  }, [bridgeStatus])

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/telemetry/sessions')
      if (res.ok) {
        const data = await res.json()
        setSessions(data.sessions || [])
      }
    } catch {
      // Python service not available
    }
  }, [])

  const loadAnalysis = useCallback(async (sessionName: string) => {
    setLoading(true)
    setSelectedSession(sessionName)
    try {
      const endpoint = analysisType === 'summary' 
        ? `/api/telemetry/sessions/${encodeURIComponent(sessionName)}/summary`
        : analysisType === 'build'
        ? `/api/telemetry/sessions/${encodeURIComponent(sessionName)}/build`
        : `/api/telemetry/sessions/${encodeURIComponent(sessionName)}/coach`
      
      const res = await fetch(endpoint)
      if (res.ok) {
        const data = await res.json()
        setAnalysis(data.data)
      }
    } catch {
      setAnalysis(null)
    } finally {
      setLoading(false)
    }
  }, [analysisType])

  useEffect(() => {
    checkBridgeStatus()
    checkBridgePort()
    loadSessions()
  }, [checkBridgeStatus, checkBridgePort, loadSessions])

  const getStatusColor = () => {
    if (bridgeStatus === 'running') return 'bg-green-500'
    if (bridgeStatus === 'checking') return 'bg-yellow-500 animate-pulse'
    return 'bg-red-500'
  }

  const getStatusText = () => {
    if (bridgeStatus === 'running') return 'Bridge Connected'
    if (bridgeStatus === 'checking') return 'Checking Bridge...'
    return 'Bridge Not Running'
  }

  return (
    <div
      className={`min-h-screen ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}
    >
      <TokyoBackground isDarkMode={isDarkMode} getSecureAssetUrl={getSecureAssetUrl} />

      <div className="relative z-10 max-w-6xl mx-auto p-4">
        {/* Header */}
        <div
          className={`relative mb-6 rounded-xl overflow-hidden p-6 ${
            isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
          }`}
        >
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 ${getStatusColor()} rounded-full`}></div>
              <span
                className={`text-xs font-mono ${isDarkMode ? 'text-cyan-400' : 'text-cyan-600'}`}
              >
                TELEMETRY SYSTEM
              </span>
            </div>
          </div>
          <div className="mt-4">
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 text-transparent bg-clip-text">
              🏎️ Forza Telemetry Bridge
            </h1>
            <p className="text-sm text-gray-400">
              Real-time telemetry data visualization • {bridgeVersion ? `Bridge v${bridgeVersion}` : 'Loading...'}
            </p>
          </div>
        </div>

        {/* Setup Wizard */}
        <div
          className={`relative mb-6 rounded-xl overflow-hidden p-6 ${
            isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
          }`}
        >
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span
                className={`text-xs font-mono ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}
              >
                SETUP WIZARD
              </span>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              ⚙️ <span>Get Started in 3 Steps</span>
            </h2>

            {/* Step 1: Download */}
            <div className="mb-6 p-4 rounded-lg border border-white/10">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white`}>
                  1
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">Download Bridge</h3>
                  <p className="text-sm text-gray-400 mb-3">
                    Download the standalone telemetry bridge. No installation required — just run it.
                  </p>
                  {downloadReady ? (
                    <a
                       href="/api/bridge/download/"
                      download
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-white font-semibold text-sm transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Download Bridge
                    </a>
                  ) : (
                    <button
                      onClick={checkBridgeStatus}
                      className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold text-sm transition-colors"
                    >
                      Check Availability
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Install & Run */}
            <div className="mb-6 p-4 rounded-lg border border-white/10">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white`}>
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">Install & Run</h3>
                  <p className="text-sm text-gray-400 mb-3">
                    Extract the zip, open Command Prompt in the folder, and run:
                  </p>
                  <code className="block bg-black/40 px-4 py-2 rounded text-green-400 text-sm font-mono">
                    npm install && npm start
                  </code>
                  <p className="text-xs text-gray-500 mt-2">
                    Requires Node.js 18+ (download from nodejs.org if needed)
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3: Connect Forza */}
            <div className="p-4 rounded-lg border border-white/10">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white`}>
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">Connect Forza</h3>
                  <p className="text-sm text-gray-400 mb-3">
                    In Forza Horizon 6, go to Settings → HUD and Gameplay:
                  </p>
                  <ul className="list-disc list-inside text-sm text-gray-400 space-y-1 mb-3">
                    <li>Data Out: <span className="text-green-400">ON</span></li>
                    <li>IP Address: <span className="text-green-400">127.0.0.1</span></li>
                    <li>Port: <span className="text-green-400">5300</span></li>
                    <li>Format: <span className="text-green-400">Dash</span></li>
                  </ul>
                  <button
                    onClick={checkBridgePort}
                    disabled={portStatus === 'checking'}
                    className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
                  >
                    {portStatus === 'checking' ? 'Checking…' : '🔍 Check Connection'}
                  </button>

                  {portStatus === 'open' && (
                    <div className="mt-3 p-3 rounded-lg bg-green-500/20 border border-green-500/30">
                      <p className="text-sm text-green-400 font-medium">
                        ✅ Bridge is running — ready to receive Forza data on port 5300
                      </p>
                    </div>
                  )}
                  {portStatus === 'closed' && (
                    <div className="mt-3 p-3 rounded-lg bg-red-500/20 border border-red-500/30">
                      <p className="text-sm text-red-400 font-medium">
                        ❌ Bridge not detected — make sure the bridge is running and Forza Data Out is enabled
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Control Panel - Telemetry Dashboard */}
        <div
          className={`relative rounded-xl overflow-hidden p-6 ${
            isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
          }`}
        >
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${bridgeStatus === 'running' ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
              <span
                className={`text-xs font-mono ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}
              >
                {bridgeStatus === 'running' ? 'LIVE TELEMETRY' : 'WAITING FOR BRIDGE'}
              </span>
            </div>
          </div>
          <div className="mt-6">
            <TelemetryDashboard />
          </div>
        </div>

        {/* Recorded Sessions & Analysis */}
        <div
          className={`relative mt-6 rounded-xl overflow-hidden p-6 ${
            isDarkMode ? 'bamboo-surface-dark' : 'bamboo-surface'
          }`}
        >
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span
                className={`text-xs font-mono ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}
              >
                RECORDED SESSIONS & ANALYSIS
              </span>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Session Analysis</h2>
              <button
                onClick={loadSessions}
                className="px-3 py-1.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold transition-colors"
              >
                Refresh Sessions
              </button>
            </div>

            {sessions.length === 0 ? (
              <p className="text-sm text-gray-400 mb-4">
                No recorded sessions found. Start recording from the live dashboard above.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                {sessions.map((session) => (
                  <div
                    key={session.name}
                    onClick={() => loadAnalysis(session.name)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedSession === session.name
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-white/10 hover:border-purple-500/50'
                    }`}
                  >
                    <div className="font-semibold">{session.name}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {session.laps} lap{session.laps !== 1 ? 's' : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedSession && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  {(['summary', 'build', 'coach'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setAnalysisType(type)
                        loadAnalysis(selectedSession)
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        analysisType === type
                          ? 'bg-purple-500 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      {type === 'summary' ? '📊 Tune Analysis' : type === 'build' ? '🔧 Build Recs' : '🏎️ Coaching'}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <div className="text-center py-8 text-gray-400">Loading analysis...</div>
                ) : analysis ? (
                  <div className="p-4 rounded-lg bg-black/20 border border-white/10">
                    <pre className="text-xs text-gray-300 whitespace-pre-wrap overflow-auto max-h-96">
                      {JSON.stringify(analysis, null, 2)}
                    </pre>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
