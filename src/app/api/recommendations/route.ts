import { NextRequest, NextResponse } from "next/server";
import { CATALOGUE, type ShoeDesign } from "@/lib/catalogue";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const limit = rateLimit(req, "recommendations", 60, 10 * 60);
  if (!limit.ok) {
    return tooManyRequests(limit, "Too many requests. Please slow down.");
  }

  try {
    const body = await req.json();
    const { shoeType, occasion, colour, budget, material, heelHeight } = body;

    const scored = CATALOGUE.map((design) => {
      let score = 0;
      if (shoeType && design.type === shoeType) score += 4;
      if (occasion && design.occasions.includes(occasion)) score += 2;
      if (colour && design.colour === colour) score += 2;
      if (budget && design.priceBand === budget) score += 2;
      if (material && design.material === material) score += 1;
      if (heelHeight && design.heelHeight === heelHeight) score += 1;
      return { design, score };
    })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((s) => s.design as ShoeDesign);

    return NextResponse.json({ matches: scored });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
