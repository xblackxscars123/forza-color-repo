import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    const filePath = join(process.cwd(), 'public', 'carColors.json')
    if (!existsSync(filePath)) {
      return NextResponse.json({ count: 0 }, { status: 200 })
    }

    // Read just enough to count array entries without full parse
    const raw = readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)
    const count = Array.isArray(data) ? data.length : 0

    return NextResponse.json(
      { count },
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'public, max-age=86400, stale-while-revalidate=604800',
        },
      }
    )
  } catch {
    return NextResponse.json({ count: 0 }, { status: 200 })
  }
}