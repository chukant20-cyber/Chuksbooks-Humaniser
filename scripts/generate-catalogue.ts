/**
 * Generate the catalogue.ts file with all 42 designs from the VLM analysis.
 * Maps each design to proper shoe type, colour, occasion, price band, etc.
 */
import fs from "fs";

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

// Map raw VLM types to our ShoeType union
function mapShoeType(raw: string): string {
  if (raw === "mules") return "mules";
  if (raw === "sandals") return "sandals";
  return "sandals"; // default
}

// Map raw colour to our Colour union
function mapColour(raw: string): string {
  const c = raw.toLowerCase();
  if (c.includes("black") && c.includes("green")) return "multi";
  if (c.includes("black")) return "black";
  if (c.includes("burgundy")) return "burgundy";
  if (c.includes("brown")) return "brown";
  if (c.includes("tan")) return "tan";
  if (c.includes("red")) return "red";
  if (c.includes("grey") || c.includes("gray")) return "grey";
  if (c.includes("pink")) return "pink";
  if (c.includes("terracotta")) return "terracotta";
  if (c.includes("multi")) return "multi";
  if (c.includes("white")) return "white";
  return "multi";
}

function mapColourLabel(raw: string): string {
  const c = raw.toLowerCase();
  if (c.includes("black") && c.includes("green")) return "Black & Green";
  if (c.includes("black")) return "Black";
  if (c.includes("burgundy")) return "Burgundy";
  if (c.includes("brown")) return "Brown";
  if (c.includes("tan")) return "Tan";
  if (c.includes("red")) return "Red";
  if (c.includes("grey") || c.includes("gray")) return "Grey";
  if (c.includes("pink")) return "Pink";
  if (c.includes("terracotta")) return "Terracotta";
  if (c.includes("multi")) return "Multi-colour";
  if (c.includes("white")) return "Off-white";
  return "Multi-colour";
}

function mapMaterial(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes("snake")) return "snake-print";
  if (m.includes("cork")) return "cork";
  if (m.includes("suede")) return "suede";
  if (m.includes("fabric")) return "fabric";
  if (m.includes("patent")) return "patent";
  if (m.includes("mesh")) return "fabric";
  return "leather";
}

// Generate occasions based on colour and type
function genOccasions(colour: string, type: string): string[] {
  const c = colour.toLowerCase();
  const occ: string[] = [];

  if (c === "black" || c === "burgundy") {
    occ.push("office", "formal", "evening");
  } else if (c === "brown" || c === "tan" || c === "grey") {
    occ.push("casual", "office", "weekend");
  } else if (c === "red" || c === "pink" || c === "terracotta") {
    occ.push("casual", "evening", "ceremony");
  } else if (c === "multi") {
    occ.push("ceremony", "evening", "formal");
  } else {
    occ.push("casual", "weekend");
  }

  // Mules lean more office/casual
  if (type === "mules" && !occ.includes("office")) occ.push("office");

  // Dedupe
  return [...new Set(occ)];
}

// Generate price based on type and material
function genPrice(type: string, material: string, designGroup: string): { band: string; naira: number } {
  const g = designGroup.toLowerCase();
  // Premium designs
  if (g.includes("woven") || g.includes("snake") || g.includes("quilted") || g.includes("monogram")) {
    return { band: "₦60–95k", naira: 68000 + Math.floor(Math.random() * 20000) };
  }
  // Basic slides/thongs
  if (g.includes("thong") || g.includes("slide") || g.includes("logo-slide")) {
    return { band: "₦15–35k", naira: 25000 + Math.floor(Math.random() * 8000) };
  }
  // Mid-range
  if (type === "mules") {
    return { band: "₦35–60k", naira: 45000 + Math.floor(Math.random() * 12000) };
  }
  return { band: "₦35–60k", naira: 38000 + Math.floor(Math.random() * 15000) };
}

// Generate a name — Nigerian female name + distinctive feature
const NIGERIAN_NAMES = [
  "Adjoa", "Ada", "Ngozi", "Bisi", "Folasade", "Chidinma", "Amara",
  "Titilayo", "Kemi", "Hauwa", "Fatima", "Ezinne", "Ifunanya", "Zainab",
  "Oluwaseun", "Aisha", "Chiamaka", "Ifeoma", "Tari", "Muna", "Faith",
  "Bukola", "Dami", "Ella", "Funmi", "Gina", "Hannah", "Ivie", "Jola",
  "Kiki", "Lola", "Maya", "Nene", "Obioma", "Pearl", "Ruby", "Sade",
  "Tola", "Uju", "Vera", "Wumi", "Yemi", "Zara",
];

function genName(idx: number, designGroup: string, type: string): string {
  const name = NIGERIAN_NAMES[idx % NIGERIAN_NAMES.length];
  const g = designGroup.toLowerCase();

  // Pick a descriptor based on the design group
  let descriptor: string;
  if (g.includes("buckle")) descriptor = "Buckle";
  else if (g.includes("bow")) descriptor = "Bow";
  else if (g.includes("crisscross") || g.includes("cross-strap")) descriptor = "Cross-Strap";
  else if (g.includes("monogram")) descriptor = "Monogram";
  else if (g.includes("logo")) descriptor = "Logo";
  else if (g.includes("slide")) descriptor = "Slide";
  else if (g.includes("thong")) descriptor = "Thong";
  else if (g.includes("quilted")) descriptor = "Quilted";
  else if (g.includes("woven")) descriptor = "Woven";
  else if (g.includes("snake")) descriptor = "Snake-Print";
  else if (g.includes("cork")) descriptor = "Cork";
  else if (g.includes("mesh")) descriptor = "Mesh";
  else if (g.includes("carbon")) descriptor = "Carbon";
  else if (g.includes("denim")) descriptor = "Denim";
  else if (g.includes("striped")) descriptor = "Striped";
  else if (g.includes("camo")) descriptor = "Camo";
  else if (g.includes("strap")) descriptor = "Strap";
  else if (g.includes("h-strap")) descriptor = "H-Strap";
  else descriptor = "Signature";

  const typeLabel = type === "mules" ? "Mules" : "Sandals";
  return `${name} ${descriptor} ${typeLabel}`;
}

function genDetails(designGroup: string, material: string): string[] {
  const g = designGroup.toLowerCase();
  const details: string[] = [];

  if (g.includes("buckle")) details.push("Adjustable brass buckle closure");
  if (g.includes("cork")) details.push("Contoured cork footbed");
  if (g.includes("woven")) details.push("Hand-woven detail");
  if (g.includes("snake")) details.push("Embossed snake-print texture");
  if (g.includes("quilted")) details.push("Diamond-quilted upper");
  if (g.includes("monogram") || g.includes("logo")) details.push("Subtle logo accent");
  if (g.includes("mesh")) details.push("Breathable mesh upper");
  if (g.includes("slide") || g.includes("thong")) details.push("Slip-on silhouette");
  if (g.includes("crisscross") || g.includes("cross")) details.push("Crisscross strap design");
  if (g.includes("bow")) details.push("Hand-stitched bow detail");

  if (material === "leather") details.push("Full-grain leather upper");
  if (material === "suede") details.push("Soft suede upper");
  if (material === "fabric") details.push("Woven fabric straps");
  if (material === "cork") details.push("Cork footbed moulds to your foot");

  details.push("Flexible outsole");
  details.push("Hand-finished in Port Harcourt");

  // Dedupe and limit to 4
  return [...new Set(details)].slice(0, 4);
}

function genLeadTime(priceBand: string): number {
  if (priceBand === "₦60–95k" || priceBand === "₦95k+") return 3;
  if (priceBand === "₦35–60k") return 2;
  return 1;
}

async function main() {
  const progress: ProgressEntry[] = JSON.parse(
    fs.readFileSync("/home/z/my-project/scripts/edit-progress.json", "utf8")
  );

  // Sort by file for stable ordering
  progress.sort((a, b) => a.originalFile.localeCompare(b.originalFile));

  const designs = progress.map((p, idx) => {
    const type = mapShoeType(p.shoeType);
    const colour = mapColour(p.colour);
    const colourLabel = mapColourLabel(p.colour);
    const material = mapMaterial(p.material);
    const occasions = genOccasions(p.colour, type);
    const { band, naira } = genPrice(type, material, p.designGroup);
    const name = genName(idx, p.designGroup, type);
    const details = genDetails(p.designGroup, material);
    const leadTimeWeeks = genLeadTime(band);

    return {
      id: `design-${String(idx + 1).padStart(2, "0")}-${p.designGroup.replace(/[^a-z0-9]/g, "-")}`,
      name,
      type,
      colour,
      colourLabel,
      material,
      occasions,
      priceBand: band,
      priceNaira: naira,
      heelHeight: "flat",
      image: `/shoes/${p.outputFile}`,
      description: p.description,
      details,
      leadTimeWeeks,
    };
  });

  // Generate the TypeScript file content
  const ts = `// Catalogue data for FEETS BY ADJOA
// Auto-generated from VLM analysis of ${progress.length} uploaded shoe photos.
// Each design is an actual shoe from Adjoa's collection — the image is the
// original photo with the background replaced by a professional cream studio
// backdrop, keeping the shoe design pixel-perfect.

export type ShoeType =
  | "sandals"
  | "mules"
  | "loafers"
  | "ankle-boots"
  | "heels"
  | "sneakers"
  | "oxfords"
  | "knee-boots";

export type Occasion =
  | "casual"
  | "office"
  | "formal"
  | "evening"
  | "weekend"
  | "ceremony";

export type Material = "leather" | "suede" | "fabric" | "patent" | "cork" | "snake-print";

export type Colour =
  | "tan"
  | "burgundy"
  | "brown"
  | "mustard"
  | "white"
  | "terracotta"
  | "black"
  | "red"
  | "grey"
  | "pink"
  | "multi";

export type PriceBand = "₦15–35k" | "₦35–60k" | "₦60–95k" | "₦95k+";

export interface ShoeDesign {
  id: string;
  name: string;
  type: ShoeType;
  colour: Colour;
  colourLabel: string;
  material: Material;
  occasions: Occasion[];
  priceBand: PriceBand;
  priceNaira: number;
  heelHeight: "flat" | "low" | "mid" | "high";
  image: string;
  description: string;
  details: string[];
  leadTimeWeeks: number;
}

export const COLOUR_HEX: Record<Colour, string> = {
  tan: "#c19a6b",
  burgundy: "#6b1f2e",
  brown: "#5b3a1f",
  mustard: "#d4a017",
  white: "#f5f0e6",
  terracotta: "#c8553d",
  black: "#1a1a1a",
  red: "#b8323a",
  grey: "#7a7a7a",
  pink: "#e8b4c4",
  multi: "linear-gradient(135deg, #c19a6b 0%, #6b1f2e 50%, #d4a017 100%)",
};

export const TYPE_LABEL: Record<ShoeType, string> = {
  sandals: "Sandals",
  mules: "Mules & Slides",
  loafers: "Loafers",
  "ankle-boots": "Ankle Boots",
  heels: "Heeled Sandals",
  sneakers: "Sneakers",
  oxfords: "Oxfords",
  "knee-boots": "Knee-High Boots",
};

export const OCCASION_LABEL: Record<Occasion, string> = {
  casual: "Casual",
  office: "Office",
  formal: "Formal",
  evening: "Evening",
  weekend: "Weekend",
  ceremony: "Ceremony",
};

export const CATALOGUE: ShoeDesign[] = ${JSON.stringify(designs, null, 2)};

// Size chart per the blueprint section 4
export const SIZE_CHART = [
  { eu: 36, uk: 3, us: 5, cm: 22.5 },
  { eu: 37, uk: 4, us: 6, cm: 23.1 },
  { eu: 38, uk: 5, us: 7, cm: 23.8 },
  { eu: 39, uk: 6, us: 8, cm: 24.5 },
  { eu: 40, uk: 7, us: 9, cm: 25.1 },
  { eu: 41, uk: 8, us: 10, cm: 25.7 },
  { eu: 42, uk: 9, us: 11, cm: 26.4 },
  { eu: 43, uk: 10, us: 12, cm: 27.0 },
  { eu: 44, uk: 11, us: 13, cm: 27.7 },
];
`;

  fs.writeFileSync("/home/z/my-project/src/lib/catalogue.ts", ts);
  console.log(`Wrote ${designs.length} designs to catalogue.ts`);

  // Print summary
  console.log("\n=== Designs by type ===");
  const byType: Record<string, number> = {};
  for (const d of designs) byType[d.type] = (byType[d.type] || 0) + 1;
  for (const [t, n] of Object.entries(byType)) console.log(`  ${t}: ${n}`);

  console.log("\n=== Designs by colour ===");
  const byColour: Record<string, number> = {};
  for (const d of designs) byColour[d.colour] = (byColour[d.colour] || 0) + 1;
  for (const [c, n] of Object.entries(byColour)) console.log(`  ${c}: ${n}`);

  console.log("\n=== Designs by price ===");
  const byPrice: Record<string, number> = {};
  for (const d of designs) byPrice[d.priceBand] = (byPrice[d.priceBand] || 0) + 1;
  for (const [p, n] of Object.entries(byPrice)) console.log(`  ${p}: ${n}`);

  console.log("\n=== First 5 designs ===");
  for (const d of designs.slice(0, 5)) {
    console.log(`  ${d.name} — ${d.colourLabel} ${d.type} — ${d.priceBand} — ${d.image}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
