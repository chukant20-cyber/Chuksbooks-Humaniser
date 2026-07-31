import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export const runtime = "nodejs";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "orders");
const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large (max 8MB)" },
        { status: 400 }
      );
    }

    // Ensure upload dir exists
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    // Generate a hard-to-guess filename: <timestamp>-<random>.<ext>
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().slice(0, 4);
    const random = crypto.randomBytes(8).toString("hex");
    const timestamp = Date.now().toString(36);
    const filename = `${timestamp}-${random}.${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    // Write the file
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filepath, buffer);

    const publicUrl = `/uploads/orders/${filename}`;
    const absoluteUrl = new URL(publicUrl, req.url).href.replace(
      /^http:/,
      "https:"
    );

    console.log(
      `[/api/uploads] Saved foot photo: ${filename} (${(buffer.length / 1024).toFixed(0)}KB)`
    );

    return NextResponse.json({
      ok: true,
      filename,
      publicUrl,
      absoluteUrl,
      size: buffer.length,
      mimeType: file.type,
      originalName: file.name,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/uploads] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
