import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    const filePath = join(process.cwd(), 'public', 'carColors.json')
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { count: 0, manufacturerCount: 0, typeCount: 0 },
        { status: 200 }
      )
    }

    const raw = readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) {
      return NextResponse.json(
        { count: 0, manufacturerCount: 0, typeCount: 0 },
        { status: 200 }
      )
    }

    const count = data.length
    const manufacturers = new Set<string>()
    const types = new Set<string>()
    for (let i = 0; i < data.length; i++) {
      const entry = data[i] as Record<string, unknown>
      const make = String(entry.make ?? entry.manufacturer ?? '').trim()
      if (make) manufacturers.add(make)
      const rawType = String(entry.colorType ?? entry.paintType ?? entry.paint_type ?? '').trim()
      if (rawType) types.add(rawType)
    }

    return NextResponse.json(
      {
        count,
        manufacturerCount: manufacturers.size,
        typeCount: types.size,
      },
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
        },
      }
    )
  } catch {
    return NextResponse.json(
      { count: 0, manufacturerCount: 0, typeCount: 0 },
      { status: 200 }
    )
  }
}