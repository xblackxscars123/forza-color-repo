import { CarColor } from '@/types'
import { siteConfig } from '@/lib/config/site'

export const PYTHON_API_BASE = siteConfig.pythonApiUrl

export async function processImageWithML(imageData: string, colors: CarColor[]) {
  const response = await fetch(`${PYTHON_API_BASE}/process-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageData, colors }),
  })
  return response.json()
}

export async function analyzeColors(colors: CarColor[]) {
  const response = await fetch(`${PYTHON_API_BASE}/analyze-colors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ colors, analysisType: 'full' }),
  })
  return response.json()
}

export async function getColorRecommendations(userPreferences: Record<string, unknown>[], colors: CarColor[]) {
  const response = await fetch(`${PYTHON_API_BASE}/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userPreferences, colors }),
  })
  return response.json()
}

export async function fetchColorTrends(timeframe: string) {
  const response = await fetch(`${PYTHON_API_BASE}/color-trends/${timeframe}`)
  return response.json()
}

export async function fetchTrendPrediction() {
  const response = await fetch(`${PYTHON_API_BASE}/color-trends/predict`)
  return response.json()
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.onload = () => resolve(String(reader.result || ''))
    reader.readAsDataURL(file)
  })
}

export async function isPythonApiAvailable(): Promise<boolean> {
  // Skip health check if the API base points to localhost but we're running
  // on a non-localhost origin (e.g. production deployment). Attempting a
  // cross-origin fetch to localhost violates the Content-Security-Policy and
  // would always fail anyway.
  if (
    typeof window !== 'undefined' &&
    PYTHON_API_BASE.includes('localhost') &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return false
  }

  try {
    // The Python API is a local development service only.
    // Skip the health check when running in production to avoid CSP violations.
    if (
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
      return false
    }
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 1500)
    const response = await fetch(`${PYTHON_API_BASE.replace('/api', '')}/`, {
      method: 'GET',
      signal: controller.signal,
    })
    clearTimeout(timeout)
    return response.ok
  } catch {
    return false
  }
}

// ─── Telemetry API ────────────────────────────────────────────────────────────

export async function getTelemetrySnapshot() {
  const response = await fetch('/api/telemetry/snapshot')
  if (!response.ok) throw new Error('Failed to fetch telemetry snapshot')
  return response.json()
}

export async function getTelemetrySessions() {
  const response = await fetch('/api/telemetry/sessions')
  if (!response.ok) throw new Error('Failed to fetch telemetry sessions')
  return response.json()
}

export async function getSessionSummary(sessionName: string, goal = 'balanced') {
  const response = await fetch(`/api/telemetry/sessions/${encodeURIComponent(sessionName)}/summary?goal=${encodeURIComponent(goal)}`)
  if (!response.ok) throw new Error('Failed to fetch session summary')
  return response.json()
}

export async function getBuildRecommendations(sessionName: string) {
  const response = await fetch(`/api/telemetry/sessions/${encodeURIComponent(sessionName)}/build`)
  if (!response.ok) throw new Error('Failed to fetch build recommendations')
  return response.json()
}

export async function getDriverCoaching(sessionName: string) {
  const response = await fetch(`/api/telemetry/sessions/${encodeURIComponent(sessionName)}/coach`)
  if (!response.ok) throw new Error('Failed to fetch driver coaching')
  return response.json()
}

export async function compareLaps(sessionName: string, lapA: string, lapB: string) {
  const response = await fetch(`/api/telemetry/sessions/${encodeURIComponent(sessionName)}/compare?lap_a=${encodeURIComponent(lapA)}&lap_b=${encodeURIComponent(lapB)}`)
  if (!response.ok) throw new Error('Failed to compare laps')
  return response.json()
}
