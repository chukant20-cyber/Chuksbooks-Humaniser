// Server-side admin auth helper.
// Validates the Authorization header (Basic auth with admin credentials).
import { NextRequest } from "next/server";
import { ADMIN_CREDENTIALS } from "@/lib/admin-credentials";

export function verifyAdminAuth(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Basic ")) {
    return false;
  }
  try {
    const base64 = authHeader.slice(6);
    const decoded = Buffer.from(base64, "base64").toString("utf-8");
    const [username, password] = decoded.split(":");
    return (
      username === ADMIN_CREDENTIALS.username &&
      password === ADMIN_CREDENTIALS.password
    );
  } catch {
    return false;
  }
}

/** Build the Basic auth header value for a given username/password. */
export function buildAuthHeader(username: string, password: string): string {
  const token = Buffer.from(`${username}:${password}`).toString("base64");
  return `Basic ${token}`;
}
