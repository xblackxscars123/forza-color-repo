/**
 * services/colorDataLazy.ts
 *
 * Color data loader. Loads color data from extracted_colors.json.
 *
 * Works on both client (browser) and server (Node.js).
 */

import { CarColor } from '@/types'

function cleanColorType(type: string): string {
  const t = type.trim()
  if (!t) return 'Normal'
  
  const lower = t.toLowerCase()
  
  if (lower === 'normal' || lower === 'body') return 'Normal'
  if (lower === 'gloss') return 'Gloss'
  if (lower === 'matte') return 'Matte'
  if (lower === 'semigloss' || lower === 'semi gloss' || lower === 'semi-gloss') return 'Semigloss'
  if (lower === 'metal flake' || lower === 'metalflake') return 'Metal Flake'
  if (lower === 'metallic') return 'Metallic'
  
  if (lower.includes('two') && lower.includes('tone')) {
    if (lower.includes('polished')) return 'Two-Tone Polished'
    if (lower.includes('matte')) return 'Two-Tone Matte'
    if (lower.includes('semigloss') || lower.includes('semi gloss') || lower.includes('semi-gloss')) return 'Two-Tone Semigloss'
    return 'Two-Tone'
  }
  
  if (lower.includes('carbon') && (lower.includes('fiber') || lower.includes('fibre'))) {
    if (lower.includes('polished')) return 'Carbon Fiber Polished'
    return 'Carbon Fiber'
  }
  
  if (lower.includes('aluminum') || lower.includes('aluminium')) {
    if (lower.includes('polished')) return 'Aluminum Polished'
    if (lower.includes('semigloss') || lower.includes('semi gloss') || lower.includes('semi-gloss')) return 'Aluminum Semigloss'
    if (lower.includes('brushed')) return 'Aluminum Brushed'
    return 'Aluminum'
  }

  // Capitalize first letter of each word as fallback
  return t.replace(/\b\w/g, c => c.toUpperCase())
}

// ─── Normalizer ────────────────────────────────────────────────────────────────
function normalizeEntry(raw: Record<string, unknown>): CarColor | null {
  const make = String(raw.make ?? raw.manufacturer ?? 'Unknown')
  const colorName = String(raw.colorName ?? raw.color_name ?? 'Unnamed')
  const rawColorType = String(raw.colorType ?? raw.paintType ?? raw.paint_type ?? 'Normal')
  const colorType = cleanColorType(rawColorType)
  const model = raw.model === null || raw.model === undefined ? '' : String(raw.model)
  const year = raw.year !== null && raw.year !== undefined
    ? typeof raw.year === 'number'
      ? raw.year
      : typeof raw.year === 'string' && raw.year.trim() !== '' && !Number.isNaN(Number(raw.year))
      ? Number(raw.year)
      : null
    : null

  const c1 = raw.color1 as Record<string, number> | null
  const c2 = (raw.color2 ?? raw.color1) as Record<string, number> | null

  if (!c1 || typeof c1.h !== 'number') return null
  if (colorName === '--' || colorName.trim() === '') return null

  return {
    make,
    colorName,
    colorType,
    model,
    year,
    color1: { h: c1.h, s: c1.s, b: c1.b },
    color2: c2 ? { h: c2.h, s: c2.s, b: c2.b } : { h: c1.h, s: c1.s, b: c1.b },
  }
}

// ─── Data Loading ──────────────────────────────────────────────────────────────

/**
 * Deduplicate color entries by make + colorName + year, preferring entries with
 * richer data (e.g. model info) or simply the first seen.
 */
function dedupeColors(colors: CarColor[]): CarColor[] {
  const seen = new Map<string, CarColor>()
  for (const c of colors) {
    const key = `${c.make}||${c.colorName}||${c.year ?? ''}`
    if (!seen.has(key)) {
      seen.set(key, c)
    }
  }
  return Array.from(seen.values())
}

/**
 * Loads color data from all available sources and merges them.
 * Returns a flat array of unique CarColor entries.
 */
export async function getColorData(): Promise<CarColor[]> {
  // ── Client-side (Browser) ──────────────────────────────────────────────────
  if (typeof window !== 'undefined') {
    const allColors: CarColor[] = []

    // Primary source: carColors.json in public/ (22k+ entries)
    // Note: extracted_colors.json is intentionally NOT fetched on the client —
    // it adds ~262 KB of mostly duplicate data that gets removed by dedupeColors().
    // Server-side still reads both for completeness.
    try {
      const response = await fetch('/carColors.json')
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          allColors.push(
            ...data.map(entry => normalizeEntry(entry as Record<string, unknown>)).filter((c): c is CarColor => c !== null)
          )
        }
      }
    } catch (error) {
    }

    return dedupeColors(allColors)
  }

  // ── Server-side (Node.js) ──────────────────────────────────────────────────
  try {
    const fs = await import('fs')
    const path = await import('path')

    const allColors: CarColor[] = []

    // Primary source: carColors.json in public/
    const carColorsPath = path.join(process.cwd(), 'public', 'carColors.json')
    if (fs.existsSync(carColorsPath)) {
      try {
        const content = fs.readFileSync(carColorsPath, 'utf8')
        const data = JSON.parse(content)
        if (Array.isArray(data)) {
          allColors.push(
            ...data.map(entry => normalizeEntry(entry)).filter((c): c is CarColor => c !== null)
          )
        }
      } catch (e) {
      }
    }

    // Secondary source: extracted_colors.json at project root
    const extractedPath = path.join(process.cwd(), 'extracted_colors.json')
    if (fs.existsSync(extractedPath)) {
      try {
        const content = fs.readFileSync(extractedPath, 'utf8')
        const data = JSON.parse(content)
        if (Array.isArray(data)) {
          allColors.push(
            ...data.map(entry => normalizeEntry(entry)).filter((c): c is CarColor => c !== null)
          )
        }
      } catch (e) {
      }
    }

    return dedupeColors(allColors)
  } catch (error) {
    return []
  }
}
