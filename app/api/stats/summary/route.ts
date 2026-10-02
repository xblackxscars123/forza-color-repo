import { NextResponse } from 'next/server'
import { getDb, ensureTables } from '@/lib/db/db'

import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'stats-summary' })

export async function GET() {
  try {
    await ensureTables()
    const db = getDb()

    const likedColorsResult = await db.execute({
      sql: 'SELECT COUNT(DISTINCT color_id) AS total_liked_colors FROM user_likes',
      args: [],
    })

    const longPreviewsResult = await db.execute({
      sql: 'SELECT COUNT(DISTINCT color_id) AS total_long_preview_colors FROM color_previews WHERE duration_seconds >= 30',
      args: [],
    })

    const gleanedResult = await db.execute({
      sql: `
        SELECT COUNT(DISTINCT p.color_id) AS colors_gleaned_without_liking
        FROM color_previews p
        LEFT JOIN user_likes l ON p.color_id = l.color_id AND COALESCE(p.user_id, p.session_id) = COALESCE(l.user_id, l.session_id)
        WHERE p.duration_seconds >= 30
          AND l.color_id IS NULL
      `,
      args: [],
    })

    const totalLikedColors = likedColorsResult.rows[0]?.total_liked_colors ?? 0
    const totalLongPreviews = longPreviewsResult.rows[0]?.total_long_preview_colors ?? 0
    const gleaned = gleanedResult.rows[0]?.colors_gleaned_without_liking ?? 0

    return NextResponse.json({
      totalLikedColors: Number(totalLikedColors),
      totalLongPreviewColors: Number(totalLongPreviews),
      colorsGleanedWithoutLiking: Number(gleaned),
    })
  } catch (error) {
    log.error('Stats summary failed:', error)
    return NextResponse.json(
      { totalLikedColors: 0, totalLongPreviewColors: 0, colorsGleanedWithoutLiking: 0 },
      { status: 200 }
    )
  }
}
