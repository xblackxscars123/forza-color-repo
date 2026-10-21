import { NextResponse } from 'next/server';
import { getDb, ensureTables } from '@/lib/db/db';
import { v4 as uuidv4 } from 'uuid';
import { withRateLimit } from '@/lib/utils/rateLimit';

export const GET = withRateLimit(async function () {
  try {
    await ensureTables();
    const db = getDb();

    const result = await db.execute(`
      SELECT * FROM community_posts
      ORDER BY created_at DESC
      LIMIT 50
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Community posts fetch failed:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}, { max: 60, windowMs: 60 * 1000 });

const postHandler = async function (req: Request) {
  try {
    await ensureTables();
    const db = getDb();
    const { user_id, username, image_url, caption, car_name, tune_code } = await req.json();

    if (!user_id || !username || !image_url) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const uid = String(user_id).slice(0, 100);
    const uname = String(username).slice(0, 50);
    const imgUrl = String(image_url).slice(0, 2048);
    if (!/^https?:\/\//i.test(imgUrl)) {
      return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
    }

    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO community_posts (id, user_id, username, image_url, caption, car_name, tune_code)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id, uid, uname, imgUrl,
        caption ? String(caption).slice(0, 1000) : null,
        car_name ? String(car_name).slice(0, 100) : null,
        tune_code ? String(tune_code).slice(0, 200) : null
      ]
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Post creation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
};

export const POST = withRateLimit(postHandler, { max: 10, windowMs: 60 * 1000 });
