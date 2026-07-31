import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { ensureUploadDir } from "@/lib/paths";
import { hmac, randomToken } from "@/lib/server-crypto";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const MAX_DIMENSION = 2000; // plenty for judging foot proportions

export async function POST(req: NextRequest) {
  const limit = rateLimit(req, "uploads", 10, 10 * 60);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "Too many uploads. Please wait a few minutes and try again."
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large (max 8MB)" },
        { status: 400 }
      );
    }

    const input = Buffer.from(await file.arrayBuffer());

    // Decode and re-encode rather than trusting the declared MIME type or the
    // filename extension. Anything that isn't a real raster image fails here,
    // and the output is a clean JPEG with no original metadata carried over —
    // which also strips GPS EXIF from customer phone photos.
    let output: Buffer;
    let width: number | undefined;
    let height: number | undefined;
    try {
      const pipeline = sharp(input, { failOn: "error" }).rotate();
      const metadata = await pipeline.metadata();

      if (!metadata.width || !metadata.height) {
        throw new Error("Image has no decodable dimensions");
      }

      output = await pipeline
        .resize({
          width: MAX_DIMENSION,
          height: MAX_DIMENSION,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer();

      const outMeta = await sharp(output).metadata();
      width = outMeta.width;
      height = outMeta.height;
    } catch {
      return NextResponse.json(
        { error: "That file isn't a readable image. Please upload a photo." },
        { status: 400 }
      );
    }

    const uploadDir = ensureUploadDir();
    const filename = `${Date.now().toString(36)}-${randomToken(8)}.jpg`;
    await fs.writeFile(path.join(uploadDir, filename), output);

    // Files sit outside public/, so they're reachable only through the media
    // route and only with this signature.
    const publicUrl = `/api/uploads/${filename}?sig=${hmac(filename)}`;

    console.log(
      `[/api/uploads] Stored foot photo ${filename} ` +
        `(${(output.length / 1024).toFixed(0)}KB, ${width}x${height})`
    );

    return NextResponse.json({
      ok: true,
      filename,
      publicUrl,
      size: output.length,
      width,
      height,
      mimeType: "image/jpeg",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/uploads] error:", msg);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
