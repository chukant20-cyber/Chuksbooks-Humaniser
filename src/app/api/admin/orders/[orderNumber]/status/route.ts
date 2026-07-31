import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdminRequest } from "@/lib/admin-server";
import { footPhotoUrl } from "@/lib/order-media";
import { CATALOGUE } from "@/lib/catalogue";

export const runtime = "nodejs";

/**
 * PATCH /api/admin/orders/[orderNumber]/status
 * Body: { status: "confirmed" | "in_production" | "delivered" | "cancelled" }
 *
 * Updates the order status. Returns the updated order.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { orderNumber } = await params;
    const body = await req.json();
    const { status } = body;

    const validStatuses = [
      "submitted",
      "confirmed",
      "in_production",
      "delivered",
      "cancelled",
    ];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const updated = await db.order.update({
      where: { orderNumber },
      data: { status },
    });

    console.log(
      `[admin] Order ${orderNumber} status updated → ${status} (by admin)`
    );

    // Return enriched order
    const design = CATALOGUE.find((c) => c.id === updated.designId);
    return NextResponse.json({
      ok: true,
      order: {
        ...updated,
        preferences: safeParse(updated.preferences),
        customization: safeParse(updated.customization),
        footMeasurement: safeParse(updated.footMeasurement),
        shoeImageUrl: design?.image ?? null,
        footImageUrl: footPhotoUrl(safeParse(updated.footMeasurement)),
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/admin/orders/[orderNumber]/status] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

function safeParse(s: string | null): Record<string, unknown> {
  if (!s) return {};
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
