import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createSessionToken,
  isAdminRequest,
  sessionCookieOptions,
  verifyCredentials,
} from "@/lib/admin-server";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** GET — report whether the caller already holds a valid session. */
export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: isAdminRequest(req) });
}

/** POST — exchange credentials for an httpOnly session cookie. */
export async function POST(req: NextRequest) {
  // Login is the one endpoint worth brute-forcing, so it gets the tightest limit.
  const limit = rateLimit(req, "admin-login", 8, 15 * 60);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "Too many sign-in attempts. Please wait a few minutes and try again."
    );
  }

  let username: unknown;
  let password: unknown;
  try {
    const body = await req.json();
    username = body?.username;
    password = body?.password;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!verifyCredentials(username, password)) {
    return NextResponse.json(
      { ok: false, error: "Invalid credentials" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    ADMIN_COOKIE,
    createSessionToken(username as string),
    sessionCookieOptions()
  );
  return res;
}

/** DELETE — sign out by clearing the session cookie. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", sessionCookieOptions(0));
  return res;
}
