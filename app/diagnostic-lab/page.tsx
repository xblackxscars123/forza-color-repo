'use client'

import { useState, useEffect, useCallback } from 'react'
import ClientOnly from '@/components/system/ClientOnly'
import DiagnosticLabDashboard from '@/components/diagnostic-lab/DiagnosticLabDashboard'
import { Download } from 'lucide-react'

type PortCheckStatus = 'idle' | 'checking' | 'open' | 'closed'

export default function DiagnosticLabPage() {
  return <ClientOnly>
    <DiagnosticLabPageInner />
  </ClientOnly>
}

function DiagnosticLabPageInner() {
  const [portStatus, setPortStatus] = useState<PortCheckStatus>('idle')
  const [bridgeStatus, setBridgeStatus] = useState<'checking' | 'running' | 'stopped'>('checking')
  const [bridgeVersion, setBridgeVersion] = useState<string | null>(null)
  const [downloadReady, setDownloadReady] = useState(false)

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
  }, [])

  useEffect(() => {
    checkBridgeStatus()
    checkBridgePort()
  }, [checkBridgeStatus, checkBridgePort])

  const getStatusColor = () => {
    if (bridgeStatus === 'running') return 'bg-green-500'
    if (bridgeStatus === 'checking') return 'bg-yellow-500 animate-pulse'
    return 'bg-red-500'
  }

  return (
    <div className="min-h-screen bg-[#0B0D12] text-gray-100">
      <div className="relative z-10 max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="relative mb-6 rounded-xl overflow-hidden p-6 bg-[#11131A] border border-white/5">
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 ${getStatusColor()} rounded-full`}></div>
              <span className="text-xs font-mono text-cyan-400">
                DIAGNOSTIC LAB
              </span>
            </div>
          </div>
          <div className="mt-4">
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 text-transparent bg-clip-text">
              🏎️ FH6 Diagnostic Lab
            </h1>
            <p className="text-sm text-gray-400 max-w-2xl">
              Advanced telemetry analysis with phase-segmented corner analysis, ride frequency math,
              damper histograms, and feel dictionary diagnostics. {bridgeVersion ? `Bridge v${bridgeVersion}` : 'Loading...'}
            </p>
          </div>
        </div>

        {/* Setup Wizard */}
        <div className="relative mb-6 rounded-xl overflow-hidden p-6 bg-[#11131A] border border-white/5">
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-xs font-mono text-blue-400">SETUP WIZARD</span>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              ⚙️ <span>Get Started in 3 Steps</span>
            </h2>

            {/* Step 1: Download */}
            <div className="mb-6 p-4 rounded-lg border border-white/10">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white">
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
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white">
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
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-cyan-500 text-white">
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
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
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

        {/* Diagnostic Dashboard */}
        <div className="relative rounded-xl overflow-hidden bg-[#11131A] border border-white/5">
          <div className="absolute top-2 left-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${bridgeStatus === 'running' ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-xs font-mono text-green-400">
                {bridgeStatus === 'running' ? 'LIVE DIAGNOSTICS' : 'WAITING FOR BRIDGE'}
              </span>
            </div>
          </div>
          <div className="mt-6 p-4">
            <DiagnosticLabDashboard />
          </div>
        </div>
      </div>
    </div>
  )
}
