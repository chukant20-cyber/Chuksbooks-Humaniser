/**
 * Retry failed photo analyses with exponential backoff.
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

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function analyzeOne(zai: any, file: string): Promise<PhotoAnalysis> {
  const filePath = path.join(SRC_DIR, file);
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
  try {
    return { ...JSON.parse(clean), file };
  } catch {
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) return { ...JSON.parse(match[0]), file };
    throw new Error("No JSON: " + clean.slice(0, 100));
  }
}

async function main() {
  let results: PhotoAnalysis[] = JSON.parse(
    fs.readFileSync(OUT_FILE, "utf8")
  );
  const failed = results.filter((r) => r.shoeType === "unknown");
  console.log(`Retrying ${failed.length} failed analyses...`);

  const zai = await ZAI.create();

  for (let i = 0; i < failed.length; i++) {
    const file = failed[i].file;
    console.log(`[${i + 1}/${failed.length}] ${file}...`);

    let success = false;
    for (let attempt = 1; attempt <= 4 && !success; attempt++) {
      try {
        const parsed = await analyzeOne(zai, file);
        // Replace in results
        const idx = results.findIndex((r) => r.file === file);
        if (idx >= 0) results[idx] = parsed;
        else results.push(parsed);
        console.log(`  → ${parsed.shoeType} / ${parsed.colour} / ${parsed.designGroup}`);
        success = true;
        fs.writeFileSync(OUT_FILE, JSON.stringify(results, null, 2));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("429")) {
          const wait = 15000 * attempt;
          console.log(`  429, waiting ${wait / 1000}s...`);
          await sleep(wait);
        } else {
          console.log(`  ✗ ${msg.slice(0, 100)}`);
          break;
        }
      }
    }

    if (!success) {
      console.log(`  ✗ GIVING UP on ${file}`);
    }

    await sleep(3000);
  }

  console.log(`\nFinal count: ${results.filter(r => r.shoeType !== "unknown").length}/${results.length} analysed`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
