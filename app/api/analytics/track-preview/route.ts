import { NextResponse } from 'next/server'
import { getDb, ensureTables } from '@/lib/db/db'

import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'analytics-track-preview' })

export async function POST(request: Request) {
  try {
    await ensureTables()
    const { color_id, duration_seconds, user_id, session_id } = await request.json()

    if (!color_id || !duration_seconds || !session_id) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const db = getDb()
    await db.execute({
      sql: 'INSERT INTO color_previews (color_id, duration_seconds, user_id, session_id) VALUES (?, ?, ?, ?)',
      args: [color_id, Math.floor(duration_seconds), user_id || null, session_id],
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    log.error('Preview tracking failed:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
