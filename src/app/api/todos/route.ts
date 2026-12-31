import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { pool } from '@/lib/db';

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { rows } = await pool.query(
    'SELECT id, title, done FROM todos WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
    [user.id],
  );
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

  const { rows } = await pool.query(
    'INSERT INTO todos (user_id, title) VALUES ($1, $2) RETURNING id, title, done',
    [user.id, title],
  );
  return NextResponse.json(rows[0], { status: 201 });
}
