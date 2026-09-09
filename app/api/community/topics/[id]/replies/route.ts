import { NextResponse } from 'next/server';
import { getDb, ensureTables } from '@/lib/db/db';
import { v4 as uuidv4 } from 'uuid';
import { withRateLimit } from '@/lib/utils/rateLimit';

export const GET = withRateLimit(async function (request: Request, { params }: { params: { id: string } }) {
  try {
    await ensureTables();
    const db = getDb();
    const topicId = params.id;

    const result = await db.execute({
      sql: `SELECT * FROM forum_replies WHERE topic_id = ? ORDER BY created_at ASC`,
      args: [topicId]
    });

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Replies fetch failed:', error);
    return NextResponse.json({ error: 'Failed to fetch replies' }, { status: 500 });
  }
}, { max: 60, windowMs: 60 * 1000 });

const postHandler = async function (req: Request, { params }: { params: { id: string } }) {
  try {
    await ensureTables();
    const db = getDb();
    const topicId = params.id;
    const body = await req.json();
    const { user_id, username, content, image_url } = body;

    if (!user_id || !username || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO forum_replies (id, topic_id, user_id, username, content, image_url)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, topicId, user_id, username, content, image_url || null]
    });

    // Update replies count
    await db.execute({
      sql: `UPDATE forum_topics 
            SET replies_count = (SELECT COUNT(*) FROM forum_replies WHERE topic_id = ?),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
      args: [topicId, topicId]
    });

    const reply = await db.execute({
      sql: `SELECT * FROM forum_replies WHERE id = ?`,
      args: [id]
    });

    return NextResponse.json({ success: true, reply: reply.rows[0] });
  } catch (error) {
    console.error('Reply creation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
};

export const POST = withRateLimit(postHandler, { max: 20, windowMs: 60 * 1000 });
