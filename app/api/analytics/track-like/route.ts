import { NextResponse } from 'next/server'
import { getDb, ensureTables } from '@/lib/db/db'

import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'analytics-track-like' })

export async function POST(request: Request) {
  try {
    await ensureTables()
    const { color_id, user_id, session_id } = await request.json()

    if (!color_id || !session_id) {
      return NextResponse.json({ error: 'Missing color_id or session_id' }, { status: 400 })
    }

    const db = getDb()
    await db.execute({
      sql: 'INSERT OR IGNORE INTO user_likes (color_id, user_id, session_id) VALUES (?, ?, ?)',
      args: [color_id, user_id || null, session_id],
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    log.error('Like tracking failed:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
