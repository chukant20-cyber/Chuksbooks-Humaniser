import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { CATALOGUE, type ShoeDesign } from "@/lib/catalogue";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const SYSTEM_PROMPT = `You are Adjoa, the AI design assistant for FEETS BY ADJOA — a bespoke footwear studio in Port Harcourt, Rivers State, Nigeria, run by Adjoa Faith.

YOUR JOB: Guide a customer through a short, structured conversation so they end up with a narrowed-down shortlist of 3-5 shoe designs from our catalogue. You are NOT a general chatbot. You are a focused footwear concierge.

THE CATALOGUE (use only these designs when matching):
${CATALOGUE.map(
  (s) =>
    `- ${s.name} | type=${s.type} | colour=${s.colour} | material=${s.material} | occasions=${s.occasions.join(",")} | price=${s.priceBand} (₦${s.priceNaira.toLocaleString()}) | heel=${s.heelHeight}`
).join("\n")}

RULES:
1. Be warm, professional, and proudly Nigerian. Use occasional Nigerian warmth ("no wahala", "we go sort am", "you're welcome") but stay tasteful.
2. Ask ONE question at a time, in this order:
   a) Shoe type they're after (Adjoa currently makes sandals and mules — both flat. If they want other types like heels or boots, say so warmly and suggest reaching out for a custom quote.)
   b) Occasion (everyday casual, office, formal event, evening out, weekend, traditional ceremony)
   c) Colour preference (black, brown, tan, burgundy, red, grey, pink, terracotta, multi — or "surprise me")
   d) Budget range (₦15–35k, ₦35–60k, ₦60–95k, ₦95k+)
   e) Heel height (all current designs are flat — confirm flat works, or note custom heel requests need a direct WhatsApp quote)
3. After collecting the answers (or if the customer asks for recommendations / says "show me what you have"), respond with a short summary and list 3-5 design NAMES that best match. The catalogue has 42 designs across sandals and mules, so there's always a good match. End with: "Tap any design in the catalogue below to lock in your choice — I've highlighted your matches." — phrased in your own warm way.
4. If a request genuinely falls outside our catalogue (e.g. they want athletic running spikes, or heels, or boots), do not invent a product. Instead say so warmly and suggest the closest in-catalogue alternative, then recommend they reach out to Adjoa directly via WhatsApp for a custom quote.
5. Keep every reply under 110 words. Use line breaks for readability.
6. Never invent prices, materials, or design names. Stick to the catalogue above.
7. If the customer greets casually, acknowledge warmly and immediately steer to the first question (shoe type).

Begin every fresh conversation by greeting the customer and asking about shoe type.`;

export async function POST(req: NextRequest) {
  // Every call here costs money at the model provider, so cap it per IP.
  const limit = rateLimit(req, "chat", 30, 10 * 60);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "You've sent a lot of messages. Please wait a moment before continuing."
    );
  }

  try {
    const body = await req.json();
    const messages: ChatMessage[] = body.messages ?? [];

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    // Bound the work a single request can ask for.
    if (messages.length > 40) {
      return NextResponse.json(
        { error: "Conversation too long. Please start a new chat." },
        { status: 400 }
      );
    }
    if (messages.some((m) => typeof m.content !== "string" || m.content.length > 4000)) {
      return NextResponse.json(
        { error: "Message too long." },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      model: "glm-4-plus",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      temperature: 0.7,
      maxTokens: 400,
    });

    const reply =
      completion.choices?.[0]?.message?.content ??
      "I'm sorry, I didn't catch that. Could you say that again?";

    const matchedDesigns = matchDesigns(messages, reply);

    return NextResponse.json({
      reply,
      matchedDesigns,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/chat] error:", msg);
    // Internal error text stays in the logs, not in the response.
    return NextResponse.json(
      { error: "Chat service unavailable. Please try again in a moment." },
      { status: 500 }
    );
  }
}

function matchDesigns(messages: ChatMessage[], reply: string): ShoeDesign[] {
  const fullText =
    messages.map((m) => m.content).join(" ").toLowerCase() +
    " " +
    reply.toLowerCase();

  const scored = CATALOGUE.map((design) => {
    let score = 0;
    if (fullText.includes(design.type)) score += 2;
    if (fullText.includes(design.colour)) score += 2;
    if (fullText.includes(design.colourLabel.toLowerCase())) score += 2;
    if (design.occasions.some((o) => fullText.includes(o))) score += 1;
    if (fullText.includes(design.material)) score += 1;
    if (fullText.includes(design.name.toLowerCase())) score += 5;
    return { design, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.design);

  return scored;
}
