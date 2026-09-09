import { NextResponse } from 'next/server';
import { getDb, ensureTables } from '@/lib/db/db';
import { withRateLimit } from '@/lib/utils/rateLimit';

async function handler(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await ensureTables();
    const db = getDb();
    const topicId = params.id;

    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const userId = Buffer.from(`${ip}-${userAgent}`).toString('base64').substring(0, 32);

    const existing = await db.execute({
      sql: 'SELECT 1 FROM forum_likes WHERE topic_id = ? AND user_id = ?',
      args: [topicId, userId],
    });

    if (existing.rows.length > 0) {
      await db.execute({
        sql: 'DELETE FROM forum_likes WHERE topic_id = ? AND user_id = ?',
        args: [topicId, userId],
      });
      await db.execute({
        sql: 'UPDATE forum_topics SET likes = max(0, likes - 1) WHERE id = ?',
        args: [topicId],
      });
      return NextResponse.json({ success: true, action: 'unliked' });
    } else {
      await db.execute({
        sql: 'INSERT INTO forum_likes (topic_id, user_id) VALUES (?, ?)',
        args: [topicId, userId],
      });
      await db.execute({
        sql: 'UPDATE forum_topics SET likes = likes + 1 WHERE id = ?',
        args: [topicId],
      });
      return NextResponse.json({ success: true, action: 'liked' });
    }
  } catch (error) {
    console.error('Topic like toggle failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export const POST = withRateLimit(handler, { max: 30, windowMs: 60 * 1000 });
