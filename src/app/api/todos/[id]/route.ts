import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { pool } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const notFound = () => NextResponse.json({ error: 'Not found' }, { status: 404 });

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export async function PATCH(request: Request, { params }: Context) {
  const user = await getSessionUser(request);
  if (!user) return unauthorized();

  const id = parseId((await params).id);
  if (id === null) return notFound();

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  let title: string | null = null;
  if (body.title !== undefined) {
    title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }
  let done: boolean | null = null;
  if (body.done !== undefined) {
    if (typeof body.done !== 'boolean') {
      return NextResponse.json({ error: 'done must be a boolean' }, { status: 400 });
    }
    done = body.done;
  }

  const { rows } = await pool.query(
    `UPDATE todos SET title = COALESCE($3, title), done = COALESCE($4, done)
     WHERE id = $1 AND user_id = $2 RETURNING id, title, done`,
    [id, user.id, title, done],
  );
  if (rows.length === 0) return notFound();
  return NextResponse.json(rows[0]);
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getSessionUser(request);
  if (!user) return unauthorized();

  const id = parseId((await params).id);
  if (id === null) return notFound();

  const { rowCount } = await pool.query('DELETE FROM todos WHERE id = $1 AND user_id = $2', [
    id,
    user.id,
  ]);
  if (!rowCount) return notFound();
  return new NextResponse(null, { status: 204 });
}
