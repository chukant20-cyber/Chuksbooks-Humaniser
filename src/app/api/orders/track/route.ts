import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUS_COPY: Record<string, { label: string; detail: string }> = {
  submitted: {
    label: "Received",
    detail:
      "Adjoa has your brief and will confirm pricing and timeline on WhatsApp.",
  },
  confirmed: {
    label: "Confirmed",
    detail: "Your order is confirmed and queued for the workshop.",
  },
  in_production: {
    label: "In production",
    detail: "Your pair is being cut and stitched by hand.",
  },
  delivered: {
    label: "Delivered",
    detail: "This order has been delivered. We hope they fit beautifully.",
  },
  cancelled: {
    label: "Cancelled",
    detail: "This order was cancelled. Message Adjoa if that looks wrong.",
  },
};

/** Compare phone numbers by digits only, so +234 and 0803 formats both match. */
function normalisePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // Nigerian numbers are given as 0803… or 234803… — compare the last 10.
  return digits.slice(-10);
}

/**
 * POST /api/orders/track — let a customer check their own order.
 *
 * The order number alone is time-derived and guessable, so the matching phone
 * number acts as the shared secret. Only status is returned: no photos, no
 * address, nothing that would make this worth brute-forcing.
 */
export async function POST(req: NextRequest) {
  const limit = rateLimit(req, "track", 15, 10 * 60);
  if (!limit.ok) {
    return tooManyRequests(
      limit,
      "Too many lookups. Please wait a few minutes and try again."
    );
  }

  let orderNumber: unknown;
  let phone: unknown;
  try {
    const body = await req.json();
    orderNumber = body?.orderNumber;
    phone = body?.phone;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof orderNumber !== "string" || typeof phone !== "string") {
    return NextResponse.json(
      { error: "Order reference and phone number are both required." },
      { status: 400 }
    );
  }

  const order = await db.order.findUnique({
    where: { orderNumber: orderNumber.trim().toUpperCase() },
    select: {
      orderNumber: true,
      customerPhone: true,
      designName: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const phoneMatches =
    order && normalisePhone(order.customerPhone) === normalisePhone(phone);

  // One message for both failures so this can't confirm an order exists.
  if (!order || !phoneMatches) {
    return NextResponse.json(
      {
        error:
          "We couldn't find an order with that reference and phone number. Check both and try again.",
      },
      { status: 404 }
    );
  }

  const copy = STATUS_COPY[order.status] ?? {
    label: order.status,
    detail: "Message Adjoa on WhatsApp for an update.",
  };

  return NextResponse.json({
    ok: true,
    orderNumber: order.orderNumber,
    designName: order.designName,
    status: order.status,
    statusLabel: copy.label,
    statusDetail: copy.detail,
    placedAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  });
}
