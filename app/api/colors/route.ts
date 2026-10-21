import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { CarColor } from '@/types'

const CAR_COLORS_PATH = join(process.cwd(), 'public', 'carColors.json')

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

  return t.replace(/\b\w/g, c => c.toUpperCase())
}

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

function parseColors(data: unknown[]): CarColor[] {
  const colors: CarColor[] = []
  for (let i = 0; i < data.length; i++) {
    try {
      const entry = normalizeEntry(data[i] as Record<string, unknown>)
      if (entry) colors.push(entry)
    } catch {
      // skip malformed entries
    }
  }
  return dedupeColors(colors)
}

// Module-level cache: parse the color dataset once per server process instead
// of reading + parsing the entire JSON file on every paginated request.
let cachedColors: CarColor[] | null = null

function getColors(): CarColor[] {
  if (cachedColors) return cachedColors
  if (!existsSync(CAR_COLORS_PATH)) return []
  const raw = readFileSync(CAR_COLORS_PATH, 'utf8')
  const data = JSON.parse(raw)
  if (!Array.isArray(data)) return []
  cachedColors = parseColors(data)
  return cachedColors
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const offset = Math.max(0, parseInt(searchParams.get('offset') || '0', 10) || 0)
    const limit = Math.min(500, Math.max(1, parseInt(searchParams.get('limit') || '50', 10) || 50))

    const allColors = getColors()
    const total = allColors.length
    const colors = allColors.slice(offset, offset + limit)

    return NextResponse.json(
      { colors, total, offset, limit },
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'public, max-age=60, stale-while-revalidate=300',
        },
      }
    )
  } catch {
    return NextResponse.json({ colors: [], total: 0, offset: 0, limit: 50 }, { status: 200 })
  }
}
