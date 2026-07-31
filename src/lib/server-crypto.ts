/**
 * Signing helpers shared by the admin session and the signed-URL scheme.
 *
 * Server-only: this imports node:crypto and must never be pulled into a
 * client component.
 */
import crypto from "crypto";

let cachedSecret: string | null = null;

/**
 * The HMAC key behind admin sessions and signed upload URLs.
 *
 * Fails closed in production: without a configured secret an attacker who
 * knows the fallback could mint their own admin session, so refusing to
 * start is safer than defaulting to something guessable.
 */
export function getSigningSecret(): string {
  if (cachedSecret) return cachedSecret;

  const configured = process.env.ADMIN_SESSION_SECRET;
  if (configured && configured.length >= 32) {
    cachedSecret = configured;
    return cachedSecret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing or shorter than 32 characters. " +
        "Generate one with: openssl rand -hex 32"
    );
  }

  // Development only — regenerated per process, so sessions drop on restart.
  cachedSecret = crypto.randomBytes(32).toString("hex");
  console.warn(
    "[auth] ADMIN_SESSION_SECRET not set; using an ephemeral development secret."
  );
  return cachedSecret;
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function hmac(payload: string): string {
  return base64url(
    crypto.createHmac("sha256", getSigningSecret()).update(payload).digest()
  );
}

/** Constant-time string compare that tolerates differing lengths. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Still burn a comparison so the failure isn't measurably faster.
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Sign an arbitrary JSON payload into a `<body>.<signature>` token. */
export function signToken(payload: Record<string, unknown>): string {
  const body = base64url(JSON.stringify(payload));
  return `${body}.${hmac(body)}`;
}

/** Verify a token produced by signToken, returning its payload or null. */
export function verifyToken<T = Record<string, unknown>>(
  token: string | undefined | null
): T | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;

  const body = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!safeEqual(signature, hmac(body))) return null;

  try {
    return JSON.parse(
      Buffer.from(body.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
        "utf-8"
      )
    ) as T;
  } catch {
    return null;
  }
}

export function randomToken(bytes = 16): string {
  return crypto.randomBytes(bytes).toString("hex");
}

/** Hash a password for storage in ADMIN_PASSWORD_HASH. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

/** Verify a password against a `scrypt:<salt>:<key>` digest. */
export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, key] = parts;
  try {
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return safeEqual(derived, key);
  } catch {
    return false;
  }
}
