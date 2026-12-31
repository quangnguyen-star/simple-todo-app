import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { createSession, readCredentials, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const creds = await readCredentials(request);
  const invalid = () => NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  if (!creds) return invalid();
  const res = await query<{ id: number; email: string; password_hash: string }>(
    "SELECT id, email, password_hash FROM users WHERE email = $1",
    [creds.email]
  );
  const user = res.rows[0];
  if (!user || !(await bcrypt.compare(creds.password, user.password_hash))) return invalid();
  const token = await createSession(user.id);
  const response = NextResponse.json({ id: user.id, email: user.email });
  setSessionCookie(response, token);
  return response;
}
