import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import { resolveUploadPath } from "@/lib/paths";
import { hmac, safeEqual } from "@/lib/server-crypto";
import { isAdminRequest } from "@/lib/admin-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Serve a customer foot photo.
 *
 * These are personal data and live outside public/, so access needs either
 * the signature issued at upload time or an admin session. The signature form
 * also lets WhatsApp's servers fetch the image when sending an order.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  const filepath = resolveUploadPath(filename);
  if (!filepath) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const signature = new URL(req.url).searchParams.get("sig");
  const signatureOk = Boolean(signature && safeEqual(signature, hmac(filename)));
  if (!signatureOk && !isAdminRequest(req)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const data = await fs.readFile(filepath);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(data.length),
        "Cache-Control": "private, max-age=3600",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
