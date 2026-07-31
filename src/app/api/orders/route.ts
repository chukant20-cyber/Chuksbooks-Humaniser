import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { db } from "@/lib/db";
import { buildWhatsAppLink, buildMailtoLink } from "@/lib/contact";
import { isAdminRequest } from "@/lib/admin-server";
import { randomToken } from "@/lib/server-crypto";
import { resolveUploadPath } from "@/lib/paths";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import {
  isWhatsAppConfigured,
  sendOrderViaWhatsApp,
} from "@/lib/whatsapp-sender";
import {
  isEmailConfigured,
  sendOrderViaEmail,
} from "@/lib/email-sender";

export const runtime = "nodejs";

interface OrderPayload {
  customerName: string;
  customerPhone: string;
  customerCity?: string;
  selectedDesign?: {
    id: string;
    name: string;
    priceNaira: number;
    priceBand: string;
    leadTimeWeeks?: number;
    image?: string; // e.g. /shoes/black-buckle-sandals-08.png
  };
  preferences: Record<string, unknown>;
  customization: Record<string, unknown>;
  footMeasurement: {
    fileName?: string;
    fileSize?: number;
    referenceObject?: string;
    estimatedSizeEu?: number;
    uploadedAt?: string;
    /** Stored filename under DATA_DIR/uploads/orders. */
    uploadedFilename?: string;
    uploadedUrl?: string;
  };
  /** Honeypot field — must be empty for a genuine submission. */
  website?: string;
}

function buildOrderMessage(
  orderNumber: string,
  payload: OrderPayload,
  publicBaseUrl: string,
  viewUrl: string
): string {
  const lines: string[] = [];
  lines.push(`*New Order — Feets by Adjoa*`);
  lines.push(`Ref: ${orderNumber}`);
  lines.push(`Received: ${new Date().toLocaleString("en-NG", {
    timeZone: "Africa/Lagos",
  })}`);
  lines.push("");
  lines.push(`*Customer*`);
  lines.push(`Name: ${payload.customerName}`);
  lines.push(`Phone: ${payload.customerPhone}`);
  if (payload.customerCity) lines.push(`City: ${payload.customerCity}`);
  lines.push("");
  if (payload.selectedDesign) {
    lines.push(`*Selected design*`);
    lines.push(`${payload.selectedDesign.name}`);
    lines.push(
      `Price: ₦${payload.selectedDesign.priceNaira.toLocaleString()} (${payload.selectedDesign.priceBand})`
    );
    lines.push("");
  }
  const prefs = payload.preferences as Record<string, string>;
  if (prefs && Object.values(prefs).some((v) => v)) {
    lines.push(`*Preferences*`);
    for (const [k, v] of Object.entries(prefs)) {
      if (v) lines.push(`${k}: ${v}`);
    }
    lines.push("");
  }
  const custom = payload.customization as Record<string, string>;
  if (custom && Object.values(custom).some((v) => v)) {
    lines.push(`*Customisation requests*`);
    for (const [k, v] of Object.entries(custom)) {
      if (v) lines.push(`${k}: ${v}`);
    }
    lines.push("");
  }
  const foot = payload.footMeasurement;
  if (foot && (foot.fileName || foot.uploadedUrl)) {
    lines.push(`*Foot photo*`);
    if (foot.fileName) lines.push(`File: ${foot.fileName}`);
    if (foot.referenceObject) lines.push(`Reference: ${foot.referenceObject}`);
    if (foot.estimatedSizeEu) lines.push(`Est. EU size: ${foot.estimatedSizeEu}`);
    lines.push("");
  }
  lines.push(`View full order with photos:`);
  lines.push(viewUrl);
  lines.push("");
  lines.push(`Please confirm final pricing and production timeline. Thank you!`);
  return lines.join("\n");
}

function buildOrderEmail(
  orderNumber: string,
  payload: OrderPayload,
  viewUrl: string
): { subject: string; textBody: string; htmlBody: string } {
  const subject = `New Order ${orderNumber} — ${payload.customerName}`;

  const textBody = `New Order — Feets by Adjoa
Ref: ${orderNumber}
Received: ${new Date().toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}

CUSTOMER
Name: ${payload.customerName}
Phone: ${payload.customerPhone}
${payload.customerCity ? `City: ${payload.customerCity}` : ""}

SELECTED DESIGN
${payload.selectedDesign?.name ?? "—"}
Price: ₦${payload.selectedDesign?.priceNaira.toLocaleString() ?? "—"} (${payload.selectedDesign?.priceBand ?? ""})

PREFERENCES
${Object.entries(payload.preferences as Record<string, string>)
  .filter(([, v]) => v)
  .map(([k, v]) => `${k}: ${v}`)
  .join("\n") || "None"}

CUSTOMISATION REQUESTS
${Object.entries(payload.customization as Record<string, string>)
  .filter(([, v]) => v)
  .map(([k, v]) => `${k}: ${v}`)
  .join("\n") || "None"}

FOOT PHOTO
File: ${payload.footMeasurement?.fileName ?? "—"}
Reference: ${payload.footMeasurement?.referenceObject ?? "—"}
Est. EU size: ${payload.footMeasurement?.estimatedSizeEu ?? "—"}

View full order with photos:
${viewUrl}

Both images are attached to this email as files.

Please confirm final pricing and production timeline. Thank you!`;

  const htmlBody = `<div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;background:#fff;border:1px solid #e5e1d5;border-radius:8px;overflow:hidden">
  <div style="background:#5b3a1f;color:#faf5eb;padding:20px">
    <h1 style="margin:0;font-size:18px">New Order — Feets by Adjoa</h1>
    <p style="margin:4px 0 0;opacity:0.85;font-size:13px">Ref: ${orderNumber} · ${new Date().toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}</p>
  </div>
  <div style="padding:20px">
    <h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8a7a5c;margin:0 0 8px;border-bottom:1px solid #e5e1d5;padding-bottom:4px">Customer</h2>
    <p style="margin:0 0 12px"><strong>${payload.customerName}</strong><br/>${payload.customerPhone}${payload.customerCity ? `<br/>${payload.customerCity}` : ""}</p>

    <h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8a7a5c;margin:0 0 8px;border-bottom:1px solid #e5e1d5;padding-bottom:4px">Selected design</h2>
    <p style="margin:0 0 12px"><strong>${payload.selectedDesign?.name ?? "—"}</strong><br/>₦${payload.selectedDesign?.priceNaira.toLocaleString() ?? "—"} (${payload.selectedDesign?.priceBand ?? ""})</p>

    <h2 style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#8a7a5c;margin:0 0 8px;border-bottom:1px solid #e5e1d5;padding-bottom:4px">Foot photo</h2>
    <p style="margin:0 0 12px">File: ${payload.footMeasurement?.fileName ?? "—"}<br/>Reference: ${payload.footMeasurement?.referenceObject ?? "—"}<br/>Est. EU size: ${payload.footMeasurement?.estimatedSizeEu ?? "—"}</p>

    <p style="margin:16px 0 8px;font-size:13px">Both images are attached to this email as files. View the full order online:</p>
    <p style="margin:0"><a href="${viewUrl}" style="color:#c8553d">${viewUrl}</a></p>
  </div>
</div>`;

  return { subject, textBody, htmlBody };
}

/** Order reference shown to the customer. Minted server-side only. */
function generateOrderNumber(): string {
  return (
    "FBA-" +
    Date.now().toString(36).toUpperCase().slice(-6) +
    "-" +
    randomToken(2).toUpperCase()
  );
}

function getPublicBaseUrl(req: NextRequest): string {
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const host =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "localhost";
  return `${proto}://${host}`;
}

export async function POST(req: NextRequest) {
  const limit = rateLimit(req, "orders", 5, 10 * 60);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "You've submitted several orders already. Please wait a few minutes, or message Adjoa directly on WhatsApp."
    );
  }

  try {
    const body = (await req.json()) as OrderPayload;
    const publicBaseUrl = getPublicBaseUrl(req);

    // Honeypot — a filled hidden field means an automated submission.
    // Answer as if it succeeded so the bot has nothing to tune against.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      console.warn("[/api/orders] Discarded a honeypot submission.");
      return NextResponse.json({
        ok: true,
        orderNumber: `FBA-${randomToken(3).toUpperCase()}`,
        nextStep: "Thank you — your order has been received.",
        attachedImages: [],
      });
    }

    if (!body.customerName || !body.customerPhone) {
      return NextResponse.json(
        { error: "Customer name and phone are required" },
        { status: 400 }
      );
    }

    const orderNumber = generateOrderNumber();
    // Unguessable per-order key: the view page holds personal data, so the
    // order number alone (which is time-derived) must not be enough to open it.
    const viewToken = randomToken(16);

    const viewUrl = `${publicBaseUrl}/api/orders/${orderNumber}/view?t=${viewToken}`;
    const messageText = buildOrderMessage(orderNumber, body, publicBaseUrl, viewUrl);
    const { subject, textBody, htmlBody } = buildOrderEmail(
      orderNumber,
      body,
      viewUrl
    );

    // WhatsApp deep link — fallback when Business API isn't configured
    const whatsappDeepLink = buildWhatsAppLink(messageText);
    // mailto: link — fallback when SMTP isn't configured
    const emailDeepLink = buildMailtoLink(subject, textBody);

    // Resolve local file paths for email attachments + WhatsApp media URLs
    const shoeImageLocalPath = body.selectedDesign?.image
      ? path.join(process.cwd(), "public", body.selectedDesign.image)
      : undefined;
    const shoeImagePublicUrl = body.selectedDesign?.image
      ? `${publicBaseUrl}${body.selectedDesign.image}`
      : undefined;

    // Foot photos live outside public/, so resolve them through the data dir.
    const footImageLocalPath = body.footMeasurement?.uploadedFilename
      ? resolveUploadPath(body.footMeasurement.uploadedFilename) ?? undefined
      : undefined;
    const footImagePublicUrl = body.footMeasurement?.uploadedUrl
      ? `${publicBaseUrl}${body.footMeasurement.uploadedUrl}`
      : undefined;

    // Persist to database FIRST so the order is saved even if sends fail
    const saved = await db.order.create({
      data: {
        orderNumber,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerCity: body.customerCity ?? null,
        designId: body.selectedDesign?.id ?? null,
        designName: body.selectedDesign?.name ?? null,
        priceNaira: body.selectedDesign?.priceNaira ?? null,
        priceBand: body.selectedDesign?.priceBand ?? null,
        preferences: JSON.stringify(body.preferences ?? {}),
        customization: JSON.stringify(body.customization ?? {}),
        footMeasurement: JSON.stringify(body.footMeasurement ?? {}),
        whatsappLink: whatsappDeepLink,
        emailLink: emailDeepLink,
        viewToken,
        status: "submitted",
      },
    });

    console.log(
      `[/api/orders] Order ${orderNumber} saved (id=${saved.id}). ` +
        `WhatsApp API configured: ${isWhatsAppConfigured()}, ` +
        `Email configured: ${isEmailConfigured()}`
    );

    // === AUTO-SEND VIA WHATSAPP BUSINESS API ===
    // Sends actual image messages (not links) directly to Adjoa's WhatsApp.
    let whatsappResult: Awaited<ReturnType<typeof sendOrderViaWhatsApp>> | null =
      null;
    if (isWhatsAppConfigured()) {
      console.log(`[/api/orders] Auto-sending via WhatsApp Business API...`);
      whatsappResult = await sendOrderViaWhatsApp({
        orderNumber,
        messageText,
        shoeImageUrl: shoeImagePublicUrl,
        shoeImageCaption: `Selected design — ${body.selectedDesign?.name ?? ""}`,
        footImageUrl: footImagePublicUrl,
        footImageCaption: `Customer foot photo`,
      });
      console.log(`[/api/orders] WhatsApp result:`, whatsappResult);
    }

    // === AUTO-SEND VIA EMAIL WITH ATTACHMENTS ===
    // Sends actual email with both images attached as files.
    let emailResult: Awaited<ReturnType<typeof sendOrderViaEmail>> | null = null;
    if (isEmailConfigured()) {
      console.log(`[/api/orders] Auto-sending email with attachments...`);
      emailResult = await sendOrderViaEmail({
        orderNumber,
        subject,
        textBody,
        htmlBody,
        shoeImagePath: shoeImageLocalPath,
        footImagePath: footImageLocalPath,
      });
      console.log(`[/api/orders] Email result:`, emailResult);
    }

    // Determine the status message for the UI
    const autoSentVia: string[] = [];
    if (whatsappResult?.sentText) autoSentVia.push("WhatsApp");
    if (emailResult?.ok && emailResult.attachmentsSent > 0) autoSentVia.push("email");

    let nextStep: string;
    if (autoSentVia.length > 0) {
      nextStep = `✓ Your order has been auto-sent to Adjoa via ${autoSentVia.join(" and ")} — including the design photo and your foot photo as actual image attachments. She'll reply on WhatsApp within 24 hours.`;
    } else {
      nextStep = `Tap "Send to Adjoa on WhatsApp" below to fire off your order brief. She'll see the full order (with photos) at the view link in the message. She'll confirm final pricing and production timeline within 24 hours.`;
    }

    return NextResponse.json({
      ok: true,
      orderNumber,
      orderId: saved.id,
      receivedAt: saved.createdAt.toISOString(),
      viewUrl,
      // Auto-send results
      autoSent: autoSentVia.length > 0,
      autoSentVia,
      whatsappResult,
      emailResult,
      // Fallback links (always provided, used by the UI when autoSent is false)
      whatsappLink: whatsappDeepLink,
      emailLink: emailDeepLink,
      // Always return the image URLs for the UI's "attached images" section
      attachedImages: [
        shoeImagePublicUrl && {
          kind: "shoe",
          url: shoeImagePublicUrl,
          label: body.selectedDesign?.name ?? "Selected design",
        },
        footImagePublicUrl && {
          kind: "foot",
          url: footImagePublicUrl,
          label: "Your foot photo",
        },
      ].filter(Boolean),
      nextStep,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/orders] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// GET — list recent orders. Admin only: every row is customer personal data.
export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const orders = await db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        orderNumber: true,
        customerName: true,
        customerPhone: true,
        customerCity: true,
        designName: true,
        priceNaira: true,
        priceBand: true,
        status: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ orders });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
