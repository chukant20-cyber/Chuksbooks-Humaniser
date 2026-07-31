/**
 * Generate professional studio-style product photos for each of the 12
 * curated designs, using the VLM-generated descriptions as prompts.
 *
 * Style: warm cream background, soft directional studio lighting,
 * top-down 3/4 angle, premium e-commerce product photography —
 * matching the original AI-generated hero images we did.
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const SELECTED = "/home/z/my-project/scripts/selected-designs.json";
const OUT_DIR = "/home/z/my-project/public/shoes";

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

function buildPrompt(description: string, colour: string, type: string): string {
  // Sanitize — remove brand names (Birkenstock, Gucci, etc.) to avoid IP issues
  const cleanDesc = description
    .replace(/Birkenstock|Gucci|Prada|Louis Vuitton|LV|Chanel|Dior/i, "")
    .replace(/\s+/g, " ")
    .trim();

  return `Professional studio product photograph of a pair of handcrafted ${cleanDesc}. Premium African bespoke footwear from a Port Harcourt shoemaker. Warm cream background, soft directional studio lighting, subtle shadow, detailed stitching and material texture visible, top-down 3/4 angle, centered composition, no people, no hands, no text, no logos, high quality, elegant minimalist e-commerce product photography.`;
}

async function generateOne(
  zai: any,
  prompt: string,
  outputPath: string
): Promise<void> {
  const response = await zai.images.generations.create({
    prompt,
    size: "1024x1024",
  });
  const base64 = response.data[0].base64;
  const buffer = Buffer.from(base64, "base64");
  fs.writeFileSync(outputPath, buffer);
}

async function main() {
  const selected = JSON.parse(fs.readFileSync(SELECTED, "utf8"));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Resume-friendly: skip files that already exist
  const zai = await ZAI.create();

  for (let i = 0; i < selected.length; i++) {
    const s = selected[i];
    const outName = FILE_MAP[s.designGroup];
    if (!outName) {
      console.log(`  ✗ No mapping for ${s.designGroup}`);
      continue;
    }
    const outputPath = path.join(OUT_DIR, outName);

    // Skip if already generated
    if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 50000) {
      console.log(`[${i + 1}/${selected.length}] ${outName} — SKIP (exists)`);
      continue;
    }

    const prompt = buildPrompt(s.description, s.colour, s.shoeType);

    console.log(`[${i + 1}/${selected.length}] ${outName}`);
    console.log(`  prompt: ${prompt.slice(0, 120)}...`);

    let success = false;
    for (let attempt = 1; attempt <= 3 && !success; attempt++) {
      try {
        await generateOne(zai, prompt, outputPath);
        const stat = fs.statSync(outputPath);
        console.log(`  ✓ ${outName} (${(stat.size / 1024).toFixed(0)}KB)`);
        success = true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("429")) {
          const wait = 15000 * attempt;
          console.log(`  429, waiting ${wait / 1000}s...`);
          await new Promise((r) => setTimeout(r, wait));
        } else {
          console.error(`  ✗ attempt ${attempt}: ${msg.slice(0, 100)}`);
          if (attempt < 3) await new Promise((r) => setTimeout(r, 5000));
        }
      }
    }
    // Delay between images
    await new Promise((r) => setTimeout(r, 2500));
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
