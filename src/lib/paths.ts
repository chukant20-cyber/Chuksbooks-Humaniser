/**
 * Filesystem locations for data that must outlive a deploy.
 *
 * `output: "standalone"` replaces the build directory on every deploy, so
 * anything written under the app root (including `public/`) is lost. Point
 * DATA_DIR at a mounted volume in production and both the SQLite file and
 * customer uploads survive.
 *
 * Server-only: importing this from a client component will fail to bundle.
 */
import fs from "fs";
import path from "path";

export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");

/** Foot photos submitted with orders. Never served directly from public/. */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads", "orders");

export function ensureUploadDir(): string {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  return UPLOAD_DIR;
}

/**
 * Resolve a stored upload filename to its path on disk.
 *
 * Returns null if the name would escape UPLOAD_DIR — filenames arrive from
 * URLs, so `../` traversal has to be rejected rather than trusted.
 */
export function resolveUploadPath(filename: string): string | null {
  if (!filename || filename.includes("/") || filename.includes("\\")) {
    return null;
  }
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (resolved !== path.join(UPLOAD_DIR, filename)) {
    return null;
  }
  return resolved;
}
