import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth/session";
import { query } from "@/lib/db";


export async function GET() {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json({ admin: null }, { status: 401 });
    }

    const count = await query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM admin_profiles`
    );
    return NextResponse.json({
      admin,
      setupComplete: (count.rows[0]?.n ?? 0) > 0,
    });
  } catch {
    return NextResponse.json({ admin: null }, { status: 503 });
  }
}
