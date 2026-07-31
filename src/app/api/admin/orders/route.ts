import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CATALOGUE } from "@/lib/catalogue";
import { isAdminRequest } from "@/lib/admin-server";
import { footPhotoUrl } from "@/lib/order-media";

export const runtime = "nodejs";

/**
 * GET /api/admin/orders — list all orders with full details including
 * image URLs and parsed JSON fields.
 *
 * Supports:
 *   ?status=submitted|confirmed|in_production|delivered|cancelled
 *   ?search=<order number or customer name or phone>
 */
export async function GET(req: NextRequest) {
  // Verify admin auth (httpOnly session cookie, validated server-side)
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search")?.trim();

    const where: {
      status?: string;
      OR?: Array<Record<string, unknown>>;
    } = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { designName: { contains: search } },
      ];
    }

    const orders = await db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    // Enrich each order with parsed JSON + image URLs
    const enriched = orders.map((o) => {
      const footMeasurement = safeParse(o.footMeasurement);
      const design = CATALOGUE.find((c) => c.id === o.designId);

      return {
        ...o,
        preferences: safeParse(o.preferences),
        customization: safeParse(o.customization),
        footMeasurement,
        // Image URLs
        shoeImageUrl: design?.image ?? null,
        shoeImageFilename: design?.image?.split("/").pop() ?? null,
        footImageUrl: footPhotoUrl(footMeasurement),
        // Absolute URLs for embedding (use relative paths here, the client
        // can resolve them — keeps the API response smaller)
      };
    });

    // Summary stats
    const stats = {
      total: enriched.length,
      submitted: enriched.filter((o) => o.status === "submitted").length,
      confirmed: enriched.filter((o) => o.status === "confirmed").length,
      in_production: enriched.filter((o) => o.status === "in_production").length,
      delivered: enriched.filter((o) => o.status === "delivered").length,
      cancelled: enriched.filter((o) => o.status === "cancelled").length,
      revenue: enriched
        .filter((o) => o.status === "delivered")
        .reduce((sum, o) => sum + (o.priceNaira ?? 0), 0),
      pendingRevenue: enriched
        .filter((o) => o.status !== "delivered" && o.status !== "cancelled")
        .reduce((sum, o) => sum + (o.priceNaira ?? 0), 0),
    };

    return NextResponse.json({ orders: enriched, stats });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/admin/orders] error:", msg);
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
