import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  clearSessionCookieOptions,
  destroySession,
} from "@/lib/auth/session";


export async function POST() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  await destroySession(token);
  jar.set(clearSessionCookieOptions());
  return NextResponse.json({ ok: true });
}
