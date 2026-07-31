/**
 * Build the URL for an order's foot photo.
 *
 * Always derived from the stored filename and re-signed here. The order
 * payload also carries a URL, but that value is client-supplied and must not
 * be echoed back into pages or responses.
 *
 * Server-only.
 */
import { hmac } from "@/lib/server-crypto";
import { resolveUploadPath } from "@/lib/paths";

export function footPhotoUrl(
  footMeasurement: Record<string, unknown> | null | undefined
): string | null {
  const filename = footMeasurement?.uploadedFilename;
  if (typeof filename !== "string" || !resolveUploadPath(filename)) {
    return null;
  }
  return `/api/uploads/${filename}?sig=${hmac(filename)}`;
}
