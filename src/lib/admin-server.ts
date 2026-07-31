/**
 * Server-side admin authentication.
 *
 * Credentials live in environment variables and are compared here only —
 * nothing in this module may be imported by a client component, or the
 * password ends up in the browser bundle again.
 *
 * Configure with:
 *   ADMIN_USERNAME       — login identifier
 *   ADMIN_PASSWORD_HASH  — scrypt digest from `bun run scripts/hash-password.ts`
 *   ADMIN_PASSWORD       — plaintext fallback for local development only
 *   ADMIN_SESSION_SECRET — 32+ char HMAC key for session cookies
 */
import { NextRequest } from "next/server";
import {
  safeEqual,
  signToken,
  verifyToken,
  verifyPasswordHash,
} from "@/lib/server-crypto";

export const ADMIN_COOKIE = "fba_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

interface SessionPayload {
  sub: string;
  exp: number;
}

/**
 * Check a username/password pair against the configured credentials.
 *
 * Returns false when nothing is configured so a misconfigured deploy locks
 * the dashboard rather than leaving it open.
 */
export function verifyCredentials(
  username: unknown,
  password: unknown
): boolean {
  if (typeof username !== "string" || typeof password !== "string") {
    return false;
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const plainPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUser || (!passwordHash && !plainPassword)) {
    console.error(
      "[auth] ADMIN_USERNAME and ADMIN_PASSWORD_HASH are not configured; " +
        "refusing all admin logins."
    );
    return false;
  }

  // Evaluate both factors before returning so a wrong username and a wrong
  // password take the same amount of work.
  const userOk = safeEqual(username, expectedUser);
  const passwordOk = passwordHash
    ? verifyPasswordHash(password, passwordHash)
    : safeEqual(password, plainPassword!);

  if (!passwordHash && process.env.NODE_ENV === "production") {
    console.warn(
      "[auth] Using plaintext ADMIN_PASSWORD in production. " +
        "Set ADMIN_PASSWORD_HASH instead."
    );
  }

  return userOk && passwordOk;
}

export function createSessionToken(username: string): string {
  return signToken({
    sub: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function sessionCookieOptions(maxAge: number = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** True when the request carries a valid, unexpired admin session cookie. */
export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  const payload = verifyToken<SessionPayload>(token);
  if (!payload) return false;
  return typeof payload.exp === "number" && payload.exp > Date.now() / 1000;
}
