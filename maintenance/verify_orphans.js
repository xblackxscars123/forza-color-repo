#!/usr/bin/env node
/**
 * Verifies whether candidate component files are truly orphaned
 * by scanning ALL project files (incl. dynamic imports, next/dynamic,
 * React.lazy, and import() expressions) for any reference.
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const IGNORE = /node_modules|\.next|\.kilo|\.git|\.vercel|coverage|maintenance/
const allFiles = []

function walk(dir) {
  if (!fs.existsSync(dir)) return
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (!IGNORE.test(f)) walk(f)
    } else {
      allFiles.push(f)
    }
  }
}
walk(ROOT)

const candidates = [
  'StatsBar',
  'MobilePromoBanner',
  'ClientOnlyScripts',
  'PWAInstallButton',
  'MobileTelemetryDash',
  'TelemetryPanel',
  'TelemetryDashboard',
  'ClientTransitionWrapper',
  'RealTimeColorVisualizer',
  'LoadingOverlay',
  'NotFoundClient',
  'NotFoundWrapper',
  'LoadingSpinner',
  'MiniSwatch3D',
  'WebGLPaintPreview',
  'TransitionWrapper',
  'CarStatsRadarChart',
  'MobileGamingOptimizer',
]

function findReferences(name) {
  const refs = []
  for (const f of allFiles) {
    const base = path.basename(f).replace(/\.(tsx|ts|jsx|js|mjs|cjs)$/, '')
    if (base === name) continue // skip the file itself
    let c = ''
    try {
      c = fs.readFileSync(f, 'utf8')
    } catch {
      continue
    }
    if (!c.includes(name)) continue

    // Only count if it's an import-like reference (import / require / dynamic / import()
    const importLike = new RegExp(
      `(import\\s+|require\\s*\\(|dynamic\\s*\\(|import\\s*\\()(\\s*[^'"]*['"]?[^'"]*)?${name}`,
      'g'
    )
    if (importLike.test(c)) {
      refs.push(path.relative(ROOT, f))
    }
  }
  return refs
}

for (const c of candidates) {
  const refs = findReferences(c)
  const status = refs.length ? `REFERENCED (${refs.length}) -> ${refs.join(', ')}` : 'ORPHANED'
  console.log(`${c}: ${status}`)
}
