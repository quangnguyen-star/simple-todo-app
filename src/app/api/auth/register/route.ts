import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { createSession, readCredentials, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const creds = await readCredentials(request);
  if (!creds || !EMAIL_RE.test(creds.email) || creds.password.length < 8) {
    return NextResponse.json(
      { error: "A valid email and a password of at least 8 characters are required" },
      { status: 400 }
    );
  }
  const hash = await bcrypt.hash(creds.password, 10);
  const res = await query<{ id: number; email: string }>(
    `INSERT INTO users (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING RETURNING id, email`,
    [creds.email, hash]
  );
  const user = res.rows[0];
  if (!user) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }
  const token = await createSession(user.id);
  const response = NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  setSessionCookie(response, token);
  return response;
}
