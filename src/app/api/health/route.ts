import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  let db = true;
  try {
    await ensureSchema();
  } catch {
    db = false;
  }
  return NextResponse.json({ status: "ok", db });
}
