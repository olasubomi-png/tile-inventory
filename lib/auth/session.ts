import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import type { AdminRole, AdminUser } from "@/lib/types";

export const SESSION_COOKIE = "tile_inv_session";
const SESSION_TTL_HOURS = 12;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export async function createSession(adminId: string): Promise<string> {
  const token = createSessionToken();
  const tokenHash = hashToken(token);
  await query(
    `INSERT INTO admin_sessions (admin_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + ($3 || ' hours')::interval)`,
    [adminId, tokenHash, String(SESSION_TTL_HOURS)]
  );
  return token;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await query(`DELETE FROM admin_sessions WHERE token_hash = $1`, [
    hashToken(token),
  ]);
}

export async function getSessionAdmin(): Promise<AdminUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const res = await query<{
    id: string;
    username: string;
    role: AdminRole;
    is_active: boolean;
  }>(
    `SELECT a.id, a.username, a.role, a.is_active
     FROM admin_sessions s
     JOIN admin_profiles a ON a.id = s.admin_id
     WHERE s.token_hash = $1
       AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  const row = res.rows[0];
  if (!row || !row.is_active) return null;
  return {
    id: row.id,
    username: row.username,
    role: row.role,
  };
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getSessionAdmin();
  if (!admin) {
    throw new AuthError("Unauthorized", 401);
  }
  return admin;
}

export async function requireOwner(): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") {
    throw new AuthError("Forbidden", 403);
  }
  return admin;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function sessionCookieOptions(token: string) {
  const secure = process.env.NODE_ENV === "production";
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_HOURS * 60 * 60,
  };
}

export function clearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
