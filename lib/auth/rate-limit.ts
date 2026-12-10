import { query } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

/** Database-backed login rate limit by username key. */
export async function checkLoginRateLimit(
  username: string
): Promise<{ ok: true } | { ok: false; retryAfterMs: number }> {
  const key = username.trim().toLowerCase();
  try {
    await query(
      `INSERT INTO login_rate_limits (username_key, attempt_count, window_start)
       VALUES ($1, 0, NOW())
       ON CONFLICT (username_key) DO NOTHING`,
      [key]
    );

    const res = await query<{
      attempt_count: number;
      window_start: string;
    }>(
      `SELECT attempt_count, window_start FROM login_rate_limits WHERE username_key = $1`,
      [key]
    );
    const row = res.rows[0];
    if (!row) return { ok: true };

    const start = new Date(row.window_start).getTime();
    const elapsed = Date.now() - start;
    if (elapsed >= WINDOW_MS) {
      await query(
        `UPDATE login_rate_limits SET attempt_count = 0, window_start = NOW() WHERE username_key = $1`,
        [key]
      );
      return { ok: true };
    }
    if (row.attempt_count >= MAX_ATTEMPTS) {
      return { ok: false, retryAfterMs: WINDOW_MS - elapsed };
    }
    return { ok: true };
  } catch {
    // Fail closed on rate-limit table errors
    return { ok: false, retryAfterMs: WINDOW_MS };
  }
}

export async function recordLoginAttempt(username: string): Promise<void> {
  const key = username.trim().toLowerCase();
  try {
    await query(
      `INSERT INTO login_rate_limits (username_key, attempt_count, window_start)
       VALUES ($1, 1, NOW())
       ON CONFLICT (username_key) DO UPDATE
         SET attempt_count = login_rate_limits.attempt_count + 1`,
      [key]
    );
  } catch {
    /* ignore */
  }
}

export async function clearLoginAttempts(username: string): Promise<void> {
  const key = username.trim().toLowerCase();
  try {
    await query(`DELETE FROM login_rate_limits WHERE username_key = $1`, [key]);
  } catch {
    /* ignore */
  }
}
