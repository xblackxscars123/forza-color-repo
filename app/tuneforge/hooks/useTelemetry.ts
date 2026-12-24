'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ForzaTelemetry, parseForzaPacket } from '@/lib/telemetry/forzaParser'
import { CoTuner, CoTunerSuggestion } from '@/lib/telemetry/coTuner'

interface TelemetryState {
  connected: boolean
  connecting: boolean
  frame: ForzaTelemetry | null
  frames: ForzaTelemetry[]
  suggestions: CoTunerSuggestion[]
  error: string | null
}

type TelemetryMode = 'direct' | 'api'

export function useTelemetry(
  bridgeIp: string = 'localhost',
  bridgePort: number = 8080,
  mode: TelemetryMode = 'direct'
) {
  const [state, setState] = useState<TelemetryState>({
    connected: false,
    connecting: false,
    frame: null,
    frames: [],
    suggestions: [],
    error: null
  })

  const wsRef = useRef<WebSocket | null>(null)
  const esRef = useRef<EventSource | null>(null)
  const coTunerRef = useRef(new CoTuner())

  const processFrame = useCallback((frame: ForzaTelemetry) => {
    coTunerRef.current.addFrame(frame)
    setState(s => {
      const frames = [...s.frames, frame].slice(-500)
      return {
        ...s,
        frame,
        frames,
        suggestions: coTunerRef.current.getSuggestions()
      }
    })
  }, [])

  const connect = useCallback(() => {
    if (mode === 'direct') {
      if (wsRef.current?.readyState === WebSocket.OPEN) return

      setState(s => ({ ...s, connecting: true, error: null }))

      try {
        const ws = new WebSocket(`ws://${bridgeIp}:${bridgePort}`)
        wsRef.current = ws

        ws.onopen = () => {
          setState(s => ({ ...s, connected: true, connecting: false }))
        }

        ws.onmessage = (event) => {
          try {
            let buffer: ArrayBuffer
            if (event.data instanceof ArrayBuffer) {
              buffer = event.data
            } else if (event.data instanceof Blob) {
              event.data.arrayBuffer().then(ab => {
                const frame = parseForzaPacket(new Uint8Array(ab))
                if (frame) processFrame(frame)
              })
              return
            } else {
              return
            }

            const frame = parseForzaPacket(new Uint8Array(buffer))
            if (frame) processFrame(frame)
          } catch {
            // Ignore parse errors
          }
        }

        ws.onclose = () => {
          setState(s => ({ ...s, connected: false, connecting: false }))
        }

        ws.onerror = () => {
          setState(s => ({ ...s, error: 'Connection failed', connecting: false }))
        }
      } catch (err) {
        setState(s => ({ ...s, error: 'Failed to connect', connecting: false }))
      }
    } else {
      // API route mode via SSE
      if (esRef.current?.readyState === EventSource.OPEN) return

      setState(s => ({ ...s, connecting: true, error: null }))

      try {
        const es = new EventSource('/api/telemetry/stream')
        esRef.current = es

        es.onopen = () => {
          setState(s => ({ ...s, connected: true, connecting: false }))
        }

        es.onmessage = (event) => {
          try {
            const frame = JSON.parse(event.data) as ForzaTelemetry
            if (frame) processFrame(frame)
          } catch {
            // Ignore parse errors
          }
        }

        es.onerror = () => {
          setState(s => ({ ...s, connected: false, connecting: false, error: 'SSE connection failed' }))
          es.close()
          esRef.current = null
        }
      } catch (err) {
        setState(s => ({ ...s, error: 'Failed to connect', connecting: false }))
      }
    }
  }, [bridgeIp, bridgePort, mode, processFrame])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    esRef.current?.close()
    esRef.current = null
    coTunerRef.current.clear()
    setState(s => ({ ...s, connected: false, frame: null, frames: [], suggestions: [] }))
  }, [])

  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    ...state,
    connect,
    disconnect,
    mode
  }
}
