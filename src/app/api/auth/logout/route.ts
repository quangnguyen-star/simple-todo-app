import { NextResponse } from "next/server";
import { clearSessionCookie, destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await destroySession(request);
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return response;
}
