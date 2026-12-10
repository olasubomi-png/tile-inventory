import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  sessionCookieOptions,
} from "@/lib/auth/session";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  recordLoginAttempt,
} from "@/lib/auth/rate-limit";


export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const rl = await checkLoginRateLimit(username);
    if (!rl.ok) {
      return NextResponse.json(
        {
          error: "Too many login attempts. Try again later.",
          retryAfterMs: rl.retryAfterMs,
        },
        { status: 429 }
      );
    }

    const res = await query<{
      id: string;
      username: string;
      role: "owner" | "assistant";
      password_hash: string;
      is_active: boolean;
    }>(
      `SELECT id, username, role, password_hash, is_active
       FROM admin_profiles
       WHERE username = $1
       LIMIT 1`,
      [username]
    );
    const row = res.rows[0];

    // Constant-ish failure message to reduce enumeration
    const invalid = () =>
      NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );

    if (!row || !row.is_active) {
      await recordLoginAttempt(username);
      return invalid();
    }

    const ok = await verifyPassword(password, row.password_hash);
    if (!ok) {
      await recordLoginAttempt(username);
      return invalid();
    }

    await clearLoginAttempts(username);
    const token = await createSession(row.id);
    const jar = await cookies();
    jar.set(sessionCookieOptions(token));

    return NextResponse.json({
      ok: true,
      admin: {
        id: row.id,
        username: row.username,
        role: row.role,
      },
    });
  } catch (err) {
    console.error("[login]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Login unavailable." },
      { status: 503 }
    );
  }
}
