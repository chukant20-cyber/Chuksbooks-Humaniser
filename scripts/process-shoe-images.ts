/**
 * Process the 12 selected shoe photos into professional square images
 * with consistent treatment: white-cream background, centered, padded.
 *
 * Strategy:
 *  - Open each original photo
 *  - Auto-orient (in case of EXIF rotation)
 *  - Resize so the longest side fits in a 1024px square
 *  - Composite onto a warm cream background (matching our brand)
 *  - Save as PNG to /public/shoes/
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";

const SRC_DIR = "/home/z/my-project/upload/FeetbyAdjoa/FeetbyAdjoa";
const OUT_DIR = "/home/z/my-project/public/shoes";
const SELECTED = "/home/z/my-project/scripts/selected-designs.json";

// File name mapping (slug -> output filename)
const FILE_MAP: Record<string, string> = {
  "black-buckle-sandals": "black-buckle-sandals.png",
  "burgundy-buckle-sandals": "burgundy-buckle-sandals.png",
  "tan-crisscross-strap-sandals": "tan-crisscross-sandals.png",
  "brown-bow-sandals": "brown-bow-sandals.png",
  "red-strap-sandals": "red-strap-sandals.png",
  "terracotta-thong-sandals": "terracotta-thong-sandals.png",
  "grey-cross-strap-sandals": "grey-cross-strap-sandals.png",
  "multi-woven-logo-sandals": "multi-woven-sandals.png",
  "black-leather-mules-cork-footbed": "black-cork-mules.png",
  "pink-logo-mules": "pink-logo-mules.png",
  "brown-snake-print-sandals": "brown-snake-print-sandals.png",
  "black-quilted-mules": "black-quilted-mules.png",
};

// Warm cream background matching our brand
const BG_COLOR = { r: 0xfa, g: 0xf5, b: 0xeb, alpha: 1 };

async function processOne(inputPath: string, outputPath: string) {
  const SIZE = 1024;
  const PAD = 60; // padding around image

  // First get metadata
  const meta = await sharp(inputPath).metadata();

  // Resize to fit within (SIZE - 2*PAD) x (SIZE - 2*PAD) preserving aspect
  const innerSize = SIZE - 2 * PAD;
  const resized = await sharp(inputPath)
    .rotate() // auto-orient based on EXIF
    .resize({
      width: innerSize,
      height: innerSize,
      fit: "inside",
      withoutEnlargement: true,
    })
    .toBuffer();

  const resizedMeta = await sharp(resized).metadata();

  // Composite onto cream background, centered
  await sharp({
    create: {
      width: SIZE,
      height: SIZE,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .composite([
      {
        input: resized,
        left: Math.floor((SIZE - (resizedMeta.width ?? innerSize)) / 2),
        top: Math.floor((SIZE - (resizedMeta.height ?? innerSize)) / 2),
      },
    ])
    .png({ quality: 90, compressionLevel: 8 })
    .toFile(outputPath);

  console.log(`  ✓ ${path.basename(outputPath)} (${resizedMeta.width}x${resizedMeta.height} inner)`);
}

async function main() {
  const selected = JSON.parse(fs.readFileSync(SELECTED, "utf8"));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Backup the old AI-generated images
  const backupDir = "/home/z/my-project/public/shoes-ai-backup";
  fs.mkdirSync(backupDir, { recursive: true });
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith(".png")) {
      fs.copyFileSync(path.join(OUT_DIR, f), path.join(backupDir, f));
    }
  }
  console.log(`Backed up old images to ${backupDir}`);

  // Remove old images
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith(".png")) fs.unlinkSync(path.join(OUT_DIR, f));
  }

  console.log(`\nProcessing ${selected.length} images:`);
  for (const s of selected) {
    const inputPath = path.join(SRC_DIR, s.file);
    const outName = FILE_MAP[s.designGroup];
    if (!outName) {
      console.log(`  ✗ No mapping for ${s.designGroup}`);
      continue;
    }
    const outputPath = path.join(OUT_DIR, outName);
    try {
      await processOne(inputPath, outputPath);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  ✗ Failed ${s.file}: ${msg}`);
    }
  }

  console.log("\n=== Final inventory ===");
  for (const f of fs.readdirSync(OUT_DIR).sort()) {
    const stat = fs.statSync(path.join(OUT_DIR, f));
    console.log(`  ${f} (${(stat.size / 1024).toFixed(0)}KB)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
