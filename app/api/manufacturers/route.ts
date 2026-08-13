import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    const filePath = join(process.cwd(), 'public', 'carColors.json')
    if (!existsSync(filePath)) {
      return NextResponse.json({ manufacturers: [] }, { status: 200 })
    }

    const raw = readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) {
      return NextResponse.json({ manufacturers: [] }, { status: 200 })
    }

    const manufacturers = new Set<string>()
    for (let i = 0; i < data.length; i++) {
      const entry = data[i] as Record<string, unknown>
      const make = String(entry.make ?? entry.manufacturer ?? '').trim()
      if (make) manufacturers.add(make)
    }

    return NextResponse.json(
      { manufacturers: Array.from(manufacturers).sort() },
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
        },
      }
    )
  } catch {
    return NextResponse.json({ manufacturers: [] }, { status: 200 })
  }
}
