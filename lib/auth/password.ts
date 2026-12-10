import bcrypt from "bcryptjs";

const ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(
  plain: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plain, passwordHash);
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 10) {
    return "Password must be at least 10 characters.";
  }
  if (password.length > 128) {
    return "Password is too long.";
  }
  return null;
}

export function validateUsername(username: string): string | null {
  const u = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,32}$/.test(u)) {
    return "Username must be 3–32 characters (letters, numbers, underscore).";
  }
  return null;
}
