import { NextResponse } from 'next/server'
import { getDb, ensureTables } from '@/lib/db/db'

import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'analytics-community-trends' })

export async function GET(request: Request) {
  const emptyPayload = {
    trends: [],
    last_updated: new Date().toISOString(),
    source: 'empty' as const,
  }

  // Parse limit query param (default 20, max 1000)
  const url = new URL(request.url)
  const limitParam = url.searchParams.get('limit')
  const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10), 1), 1000) : 20

  try {
    await ensureTables()
    const db = getDb()

    // Try to get pre-aggregated summary first
    try {
      const aggregated = await db.execute(
        "SELECT data FROM aggregated_stats WHERE type = 'community_summary' ORDER BY updated_at DESC LIMIT 1"
      )

      if (aggregated.rows.length > 0) {
        const data = JSON.parse(aggregated.rows[0].data as string)
        // If non-default limit requested, re-derive top-N from live query for accuracy
        if (limit !== 20) {
          const topColors = await db.execute(`
            SELECT
              color_id,
              SUM(CASE WHEN action = 'favorite' THEN 5 ELSE 1 END) as score,
              COUNT(*) as total_interactions
            FROM color_analytics
            GROUP BY color_id
            ORDER BY score DESC
            LIMIT ?
          `, [limit])
          return NextResponse.json({
            trends: topColors.rows,
            last_updated: new Date().toISOString(),
            source: 'live',
          })
        }
        return NextResponse.json({
          ...data,
          source: 'cache',
        })
      }
    } catch (cacheError) {
      console.warn('Cache query failed, falling back to live calculation:', cacheError)
    }

    // Fallback: Real-time calculation if no cache exists
    try {
      const topColors = await db.execute(`
        SELECT
          color_id,
          SUM(CASE WHEN action = 'favorite' THEN 5 ELSE 1 END) as score,
          COUNT(*) as total_interactions
        FROM color_analytics
        GROUP BY color_id
        ORDER BY score DESC
        LIMIT ?
      `, [limit])

      return NextResponse.json({
        trends: topColors.rows,
        last_updated: new Date().toISOString(),
        source: 'live',
      })
    } catch (liveError) {
      log.error('Live calculation failed:', liveError)
      return NextResponse.json(emptyPayload)
    }
  } catch (error) {
    log.error('Fetching trends failed:', error)
    return NextResponse.json(emptyPayload)
  }
}