import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import {
  hashPassword,
  validatePasswordStrength,
  validateUsername,
} from "@/lib/auth/password";
import {
  createSession,
  sessionCookieOptions,
} from "@/lib/auth/session";


/** First-time owner bootstrap. Only works when no admin_profiles exist. */
export async function GET() {
  try {
    const res = await query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM admin_profiles`
    );
    const needsSetup = (res.rows[0]?.n ?? 0) === 0;
    return NextResponse.json({ needsSetup });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      {
        needsSetup: true,
        error:
          msg.includes("does not exist") || msg.includes("relation")
            ? "Database tables may be missing. Apply migrations/001_tile_inventory.sql in Neon."
            : "Could not check setup status.",
      },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const count = await query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM admin_profiles`
    );
    if ((count.rows[0]?.n ?? 0) > 0) {
      return NextResponse.json(
        { error: "Setup already completed." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");

    const uErr = validateUsername(username);
    if (uErr) return NextResponse.json({ error: uErr }, { status: 400 });
    if (username !== "olamilekan") {
      return NextResponse.json(
        {
          error:
            'First-time owner username must be "olamilekan".',
        },
        { status: 400 }
      );
    }
    const pErr = validatePasswordStrength(password);
    if (pErr) return NextResponse.json({ error: pErr }, { status: 400 });

    const passwordHash = await hashPassword(password);
    const inserted = await query<{ id: string }>(
      `INSERT INTO admin_profiles (username, password_hash, role)
       VALUES ($1, $2, 'owner')
       RETURNING id`,
      [username, passwordHash]
    );
    const adminId = inserted.rows[0].id;
    const token = await createSession(adminId);
    const jar = await cookies();
    jar.set(sessionCookieOptions(token));

    return NextResponse.json({
      ok: true,
      admin: { id: adminId, username, role: "owner" },
    });
  } catch (err) {
    console.error("[setup]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Setup failed. Ensure database tables exist." },
      { status: 500 }
    );
  }
}
