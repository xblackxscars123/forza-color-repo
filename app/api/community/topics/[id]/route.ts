import { NextResponse } from 'next/server';
import { getDb, ensureTables } from '@/lib/db/db';
import { withRateLimit } from '@/lib/utils/rateLimit';

export const GET = withRateLimit(async function (request: Request, { params }: { params: { id: string } }) {
  try {
    await ensureTables();
    const db = getDb();
    const topicId = params.id;

    const topic = await db.execute({
      sql: `SELECT * FROM forum_topics WHERE id = ?`,
      args: [topicId]
    });

    if (topic.rows.length === 0) {
      return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
    }

    // Increment view count
    await db.execute({
      sql: `UPDATE forum_topics SET view_count = view_count + 1 WHERE id = ?`,
      args: [topicId]
    });

    const result = await db.execute({
      sql: `SELECT * FROM forum_topics WHERE id = ?`,
      args: [topicId]
    });

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Topic fetch failed:', error);
    return NextResponse.json({ error: 'Failed to fetch topic' }, { status: 500 });
  }
}, { max: 60, windowMs: 60 * 1000 });

export const DELETE = withRateLimit(async function (request: Request, { params }: { params: { id: string } }) {
  try {
    await ensureTables();
    const db = getDb();
    const topicId = params.id;

    await db.execute({
      sql: `DELETE FROM forum_replies WHERE topic_id = ?`,
      args: [topicId]
    });

    await db.execute({
      sql: `DELETE FROM forum_topics WHERE id = ?`,
      args: [topicId]
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Topic deletion failed:', error);
    return NextResponse.json({ error: 'Failed to delete topic' }, { status: 500 });
  }
}, { max: 10, windowMs: 60 * 1000 });
