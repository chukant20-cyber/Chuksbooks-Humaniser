import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";

async function main() {
  const zai = await ZAI.create();
  const imgPath = "/home/z/my-project/upload/FeetbyAdjoa/FeetbyAdjoa/IMG-20260702-WA0015.jpg";
  const buffer = fs.readFileSync(imgPath);
  const base64 = buffer.toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64}`;

  console.log("Editing image...");
  const response = await zai.images.generations.edit({
    prompt: "Professional e-commerce product photograph of these shoes on a warm cream studio background with soft directional lighting and a subtle natural shadow. Remove any hands, people, car hoods, or outdoor background elements entirely. Keep the shoes exactly as they are — same design, colour, material, shape, buckles, straps, and all details. Centered composition, top-down 3/4 angle, premium product photography, no text, no logos.",
    images: [{ url: dataUrl }],
    size: "1024x1024",
  });

  const outBase64 = response.data[0].base64;
  const outBuffer = Buffer.from(outBase64, "base64");
  fs.writeFileSync("/home/z/my-project/scripts/test-edit-1.png", outBuffer);
  console.log("Saved to /home/z/my-project/scripts/test-edit-1.png");
}

main().catch(e => { console.error(e); process.exit(1); });
