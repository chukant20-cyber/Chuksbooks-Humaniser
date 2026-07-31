/**
 * Batch-process all 43 uploaded shoe photos through image-edit to give each
 * a professional cream studio background while preserving the exact shoe design.
 *
 * Uses the VLM analysis from photo-analysis.partial.json to:
 *   - generate proper filenames based on design group
 *   - skip photos that are already processed (resume-friendly)
 *   - handle rate-limit (429) with exponential backoff
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const SRC_DIR = "/home/z/my-project/upload/FeetbyAdjoa/FeetbyAdjoa";
const OUT_DIR = "/home/z/my-project/public/shoes";
const ANALYSIS_FILE = "/home/z/my-project/scripts/photo-analysis.partial.json";
const PROGRESS_FILE = "/home/z/my-project/scripts/edit-progress.json";

const EDIT_PROMPT =
  "Professional e-commerce product photograph of these shoes on a warm cream studio background with soft directional lighting and a subtle natural shadow. Remove any hands, people, car hoods, or outdoor background elements entirely. Keep the shoes exactly as they are — same design, colour, material, shape, buckles, straps, and all details. Centered composition, top-down 3/4 angle, premium product photography, no text, no logos.";

interface Analysis {
  file: string;
  shoeType: string;
  colour: string;
  material: string;
  heelHeight: string;
  description: string;
  designGroup: string;
  isFootPhoto: boolean;
}

interface ProgressEntry {
  originalFile: string;
  outputFile: string;
  designGroup: string;
  shoeType: string;
  colour: string;
  description: string;
  material: string;
  heelHeight: string;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function sanitize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

async function editOne(
  zai: any,
  inputPath: string,
  outputPath: string
): Promise<void> {
  const buffer = fs.readFileSync(inputPath);
  const base64 = buffer.toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64}`;

  const response = await zai.images.generations.edit({
    prompt: EDIT_PROMPT,
    images: [{ url: dataUrl }],
    size: "1024x1024",
  });

  const outBase64 = response.data[0].base64;
  const outBuffer = Buffer.from(outBase64, "base64");
  fs.writeFileSync(outputPath, outBuffer);
}

async function main() {
  const startArg = parseInt(process.argv[2] ?? "0", 10);
  const countArg = parseInt(process.argv[3] ?? "5", 10);

  const analysis: Analysis[] = JSON.parse(
    fs.readFileSync(ANALYSIS_FILE, "utf8")
  );

  // Load progress
  let progress: ProgressEntry[] = [];
  if (fs.existsSync(PROGRESS_FILE)) {
    progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"));
  }
  const done = new Set(progress.map((p) => p.originalFile));

  // Filter out foot photos (we don't want those in the catalogue)
  const shoePhotos = analysis.filter((a) => !a.isFootPhoto);

  const toProcess = shoePhotos
    .slice(startArg, startArg + countArg)
    .filter((a) => !done.has(a.file));

  console.log(
    `Processing ${toProcess.length} photos (skip ${countArg - toProcess.length} already done). ` +
      `Total progress: ${done.size}/${shoePhotos.length}`
  );

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const zai = await ZAI.create();

  for (let i = 0; i < toProcess.length; i++) {
    const a = toProcess[i];
    // Build a unique filename based on design group + original index
    const idx = shoePhotos.findIndex((s) => s.file === a.file);
    const slug = sanitize(a.designGroup) || `design-${idx}`;
    const outName = `${slug}-${String(idx + 1).padStart(2, "0")}.png`;
    const outputPath = path.join(OUT_DIR, outName);

    console.log(
      `[${i + 1}/${toProcess.length}] ${a.file} → ${outName} (${a.shoeType}/${a.colour})`
    );

    let success = false;
    for (let attempt = 1; attempt <= 4 && !success; attempt++) {
      try {
        await editOne(zai, path.join(SRC_DIR, a.file), outputPath);
        const stat = fs.statSync(outputPath);
        console.log(`  ✓ ${(stat.size / 1024).toFixed(0)}KB`);

        progress.push({
          originalFile: a.file,
          outputFile: outName,
          designGroup: a.designGroup,
          shoeType: a.shoeType,
          colour: a.colour,
          description: a.description,
          material: a.material,
          heelHeight: a.heelHeight,
        });
        fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
        success = true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("429")) {
          const wait = 15000 * attempt;
          console.log(`  429, waiting ${wait / 1000}s...`);
          await sleep(wait);
        } else {
          console.error(`  ✗ attempt ${attempt}: ${msg.slice(0, 120)}`);
          if (attempt < 4) await sleep(5000 * attempt);
        }
      }
    }

    if (!success) {
      console.log(`  ✗ GIVING UP on ${a.file}`);
    }

    // Delay between images to avoid rate limit
    await sleep(3000);
  }

  console.log(
    `\nDone. Progress: ${progress.length}/${shoePhotos.length} photos processed.`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
