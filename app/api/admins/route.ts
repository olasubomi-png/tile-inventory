import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireOwner } from "@/lib/auth/session";
import { query } from "@/lib/db";
import {
  hashPassword,
  validatePasswordStrength,
  validateUsername,
} from "@/lib/auth/password";


export async function GET() {
  try {
    await requireOwner();
    const res = await query(
      `SELECT id, username, role, is_active, created_at
       FROM admin_profiles
       ORDER BY role DESC, username ASC`
    );
    return NextResponse.json({
      admins: res.rows.map((r) => ({
        id: String(r.id),
        username: String(r.username),
        role: String(r.role),
        isActive: Boolean(r.is_active),
        createdAt: new Date(String(r.created_at)).toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to list admins" }, { status: 500 });
  }
}

/** Owner creates assistant account (olasubomi) or additional assistant. */
export async function POST(req: NextRequest) {
  try {
    await requireOwner();
    const body = await req.json().catch(() => ({}));
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "assistant");

    const uErr = validateUsername(username);
    if (uErr) return NextResponse.json({ error: uErr }, { status: 400 });
    const pErr = validatePasswordStrength(password);
    if (pErr) return NextResponse.json({ error: pErr }, { status: 400 });
    if (role !== "assistant") {
      return NextResponse.json(
        { error: "Only assistant accounts can be created here." },
        { status: 400 }
      );
    }
    if (username === "olamilekan") {
      return NextResponse.json(
        { error: "Owner username is reserved." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    const inserted = await query(
      `INSERT INTO admin_profiles (username, password_hash, role)
       VALUES ($1, $2, 'assistant')
       RETURNING id, username, role`,
      [username, passwordHash]
    );

    return NextResponse.json(
      {
        admin: {
          id: String(inserted.rows[0].id),
          username: String(inserted.rows[0].username),
          role: String(inserted.rows[0].role),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return NextResponse.json(
        { error: "Username already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create admin" }, { status: 500 });
  }
}
