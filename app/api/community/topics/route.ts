import { NextResponse } from 'next/server';
import { getDb, ensureTables } from '@/lib/db/db';
import { v4 as uuidv4 } from 'uuid';
import { withRateLimit } from '@/lib/utils/rateLimit';

export const GET = withRateLimit(async function (request: Request) {
  try {
    await ensureTables();
    const db = getDb();

    const url = new URL(request.url);
    const category = url.searchParams.get('category');

    let query = `
      SELECT t.*, 
        (SELECT COUNT(*) FROM forum_replies WHERE topic_id = t.id) as actual_replies
      FROM forum_topics t
    `;
    const args: any[] = [];

    if (category) {
      query += ` WHERE t.category = ?`;
      args.push(category);
    }

    query += ` ORDER BY t.is_pinned DESC, t.created_at DESC LIMIT 50`;

    const result = await db.execute({ sql: query, args });

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Forum topics fetch failed:', error);
    return NextResponse.json({ error: 'Failed to fetch topics' }, { status: 500 });
  }
}, { max: 60, windowMs: 60 * 1000 });

const postHandler = async function (req: Request) {
  try {
    await ensureTables();
    const db = getDb();
    const body = await req.json();
    const { title, content, category, user_id, username, image_url } = body;

    if (!title || !content || !user_id || !username) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const t = String(title).trim().slice(0, 200);
    const c = String(content).trim().slice(0, 10000);
    const cat = String(category ?? 'General').slice(0, 50);
    const uid = String(user_id).slice(0, 100);
    const uname = String(username).slice(0, 50);
    if (!t || !c) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    let img: string | null = null;
    if (image_url) {
      img = String(image_url).slice(0, 2048);
      if (!/^https?:\/\//i.test(img)) {
        return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
      }
    }

    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO forum_topics (id, title, content, category, user_id, username, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, t, c, cat, uid, uname, img]
    });

    const topic = await db.execute({
      sql: `SELECT * FROM forum_topics WHERE id = ?`,
      args: [id]
    });

    return NextResponse.json({ success: true, topic: topic.rows[0] });
  } catch (error) {
    console.error('Topic creation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
};

export const POST = withRateLimit(postHandler, { max: 10, windowMs: 60 * 1000 });
