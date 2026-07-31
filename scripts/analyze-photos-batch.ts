/**
 * Categorize uploaded shoe photos using VLM — batch mode.
 * Usage: bun run scripts/analyze-photos-batch.ts <start> <count>
 * Saves partial results to photo-analysis.partial.json
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const SRC_DIR = "/home/z/my-project/upload/FeetbyAdjoa/FeetbyAdjoa";
const OUT_FILE = "/home/z/my-project/scripts/photo-analysis.partial.json";

interface PhotoAnalysis {
  file: string;
  shoeType: string;
  colour: string;
  material: string;
  heelHeight: string;
  description: string;
  designGroup: string;
  isFootPhoto: boolean;
}

async function main() {
  const startArg = parseInt(process.argv[2] ?? "0", 10);
  const countArg = parseInt(process.argv[3] ?? "10", 10);

  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => f.endsWith(".jpg") || f.endsWith(".jpeg") || f.endsWith(".png"))
    .sort();

  // Load existing partial results
  let results: PhotoAnalysis[] = [];
  if (fs.existsSync(OUT_FILE)) {
    results = JSON.parse(fs.readFileSync(OUT_FILE, "utf8"));
  }

  const alreadyDone = new Set(results.map((r) => r.file));
  const toProcess = files
    .slice(startArg, startArg + countArg)
    .filter((f) => !alreadyDone.has(f));

  console.log(
    `Processing ${toProcess.length}/${countArg} images (skip ${countArg - toProcess.length} already done). Total done so far: ${alreadyDone.size}/${files.length}`
  );

  const zai = await ZAI.create();

  for (let i = 0; i < toProcess.length; i++) {
    const file = toProcess[i];
    const filePath = path.join(SRC_DIR, file);
    console.log(`[${i + 1}/${toProcess.length}] ${file}...`);

    try {
      const buffer = fs.readFileSync(filePath);
      const base64 = buffer.toString("base64");
      const mime = file.endsWith(".png") ? "image/png" : "image/jpeg";

      const response = await zai.chat.completions.createVision({
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are a bespoke footwear expert. Analyze this image and respond ONLY with a JSON object (no markdown, no commentary) with these exact fields:

{
  "shoeType": "one of: sandals | loafers | ankle-boots | heels | sneakers | mules | oxfords | knee-boots | slippers | espadrilles | other",
  "colour": "primary colour (e.g. tan, burgundy, brown, mustard, white, terracotta, black, gold, silver, blue, pink, multi)",
  "material": "leather | suede | patent | fabric | mesh | snake-print | croc-print | other",
  "heelHeight": "flat | low | mid | high",
  "description": "one-sentence description of the shoe's distinctive features (max 25 words)",
  "designGroup": "a short slug combining type+colour+distinctive feature, e.g. 'tan-strap-sandals' or 'burgundy-loafers' — use this to group multiple photos of the SAME shoe design",
  "isFootPhoto": false
}

If the image is a photo of a HUMAN FOOT (not a shoe), set "isFootPhoto": true and "shoeType": "foot", "designGroup": "foot-photo".

Return only the JSON object, nothing else.`,
              },
              {
                type: "image_url",
                image_url: { url: `data:${mime};base64,${base64}` },
              },
            ],
          },
        ],
        thinking: { type: "disabled" },
      });

      const content = response.choices?.[0]?.message?.content ?? "{}";
      const clean = content.replace(/```json|```/g, "").trim();
      let parsed: PhotoAnalysis;
      try {
        parsed = JSON.parse(clean);
      } catch {
        const match = clean.match(/\{[\s\S]*\}/);
        if (match) {
          parsed = JSON.parse(match[0]);
        } else {
          throw new Error("No JSON found: " + clean.slice(0, 200));
        }
      }
      parsed.file = file;
      results.push(parsed);
      console.log(`  → ${parsed.shoeType} / ${parsed.colour} / ${parsed.designGroup}`);

      // Save after each one
      fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`  ✗ Failed: ${msg}`);
      results.push({
        file,
        shoeType: "unknown",
        colour: "unknown",
        material: "unknown",
        heelHeight: "unknown",
        description: "",
        designGroup: "unknown",
        isFootPhoto: false,
      });
      fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2));
    }

    await new Promise((r) => setTimeout(r, 2500));
  }

  console.log(`\nDone. Total analysed: ${results.length}/${files.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
