import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CONTACT } from "@/lib/contact";
import { CATALOGUE } from "@/lib/catalogue";
import { isAdminRequest } from "@/lib/admin-server";
import { hmac, safeEqual } from "@/lib/server-crypto";
import { resolveUploadPath } from "@/lib/paths";

export const runtime = "nodejs";
// Personal data — never cache, and keep it out of search results.
export const dynamic = "force-dynamic";

/**
 * Public order view — returns a self-contained HTML page showing the
 * full order details including both images (shoe design + foot photo)
 * inline. Adjoa can open this URL on her phone to see everything at a
 * glance, no links to click.
 *
 * URL: /api/orders/{orderNumber}/view
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await params;

  const order = await db.order.findUnique({
    where: { orderNumber },
  });

  // Same response whether the order is missing or the token is wrong, so this
  // page can't be used to probe which order numbers exist.
  const notFound = () =>
    new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;padding:2rem"><h1>Order not found</h1><p>This link is invalid or has expired.</p></body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 404 }
    );

  if (!order) return notFound();

  // This page shows the customer's name, phone and foot photo. Open it only
  // with the order's own token, or from an authenticated admin session.
  const providedToken = new URL(_req.url).searchParams.get("t");
  const tokenOk = Boolean(
    order.viewToken && providedToken && safeEqual(providedToken, order.viewToken)
  );
  if (!tokenOk && !isAdminRequest(_req)) {
    return notFound();
  }

  const preferences = safeParse(order.preferences);
  const customization = safeParse(order.customization);
  const footMeasurement = safeParse(order.footMeasurement);

  // Build absolute URLs for images
  const baseUrl = getBaseUrl(_req);
  const shoeImageFilename = order.designId ? getShoeImageFilename(order.designId) : null;
  const shoeImageHtml = shoeImageFilename
    ? `<img src="${baseUrl}/shoes/${shoeImageFilename}" alt="${escapeHtml(order.designName ?? "Design")}" style="max-width:100%;border-radius:8px;border:1px solid #e5e1d5"/>`
    : "<p>No design selected</p>";

  // Rebuild the photo URL from the stored filename rather than reusing the
  // URL from the order payload — that field is client-supplied, and pasting
  // it into an attribute would let a crafted order run script in this page.
  const footFilename =
    typeof footMeasurement?.uploadedFilename === "string"
      ? footMeasurement.uploadedFilename
      : null;
  const footImageHtml =
    footFilename && resolveUploadPath(footFilename)
      ? `<img src="${escapeHtml(`${baseUrl}/api/uploads/${footFilename}?sig=${hmac(footFilename)}`)}" alt="Customer foot photo" style="max-width:100%;border-radius:8px;border:1px solid #e5e1d5"/>`
      : "<p>No foot photo uploaded</p>";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Order ${escapeHtml(orderNumber)} — Feets by Adjoa</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#faf5eb;color:#2a1f15;margin:0;padding:1.5rem;line-height:1.5}
  .container{max-width:680px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.06)}
  .header{background:#5b3a1f;color:#faf5eb;padding:1.5rem}
  .header h1{margin:0;font-size:1.4rem;font-weight:700}
  .header .ref{font-size:0.85rem;opacity:0.8;margin-top:0.25rem}
  .body{padding:1.5rem}
  h2{font-size:0.85rem;text-transform:uppercase;letter-spacing:0.1em;color:#8a7a5c;margin:0 0 0.5rem;border-bottom:1px solid #e5e1d5;padding-bottom:0.25rem}
  .section{margin-bottom:1.5rem}
  dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:0.4rem 1rem}
  dt{color:#8a7a5c;font-size:0.9rem}
  dd{margin:0;font-weight:500}
  .images{display:grid;grid-template-columns:1fr;gap:1rem}
  @media(min-width:560px){.images{grid-template-columns:1fr 1fr}}
  .image-block img{display:block;width:100%;height:auto}
  .image-block .label{font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#8a7a5c;margin-bottom:0.4rem}
  .status{display:inline-block;padding:0.25rem 0.6rem;background:#c8553d20;color:#c8553d;border-radius:999px;font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em}
  .footer{padding:1rem 1.5rem;background:#faf5eb;font-size:0.8rem;color:#8a7a5c;text-align:center}
  .footer a{color:#5b3a1f;font-weight:600}
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>New Order — Feets by Adjoa</h1>
    <div class="ref">Reference: ${escapeHtml(orderNumber)} · ${formatDate(order.createdAt)}</div>
  </div>
  <div class="body">
    <div class="section">
      <span class="status">${escapeHtml(order.status)}</span>
    </div>
    <div class="section">
      <h2>Customer</h2>
      <dl>
        <dt>Name</dt><dd>${escapeHtml(order.customerName)}</dd>
        <dt>Phone</dt><dd>${escapeHtml(order.customerPhone)}</dd>
        ${order.customerCity ? `<dt>City</dt><dd>${escapeHtml(order.customerCity)}</dd>` : ""}
      </dl>
    </div>
    ${order.designName ? `
    <div class="section">
      <h2>Selected design</h2>
      <dl>
        <dt>Name</dt><dd>${escapeHtml(order.designName)}</dd>
        ${order.priceNaira ? `<dt>Price</dt><dd>₦${order.priceNaira.toLocaleString()} (${escapeHtml(order.priceBand ?? "")})</dd>` : ""}
      </dl>
    </div>` : ""}
    <div class="section">
      <h2>Images</h2>
      <div class="images">
        <div class="image-block">
          <div class="label">Selected design</div>
          ${shoeImageHtml}
        </div>
        <div class="image-block">
          <div class="label">Customer foot photo</div>
          ${footImageHtml}
        </div>
      </div>
    </div>
    ${Object.keys(preferences).length ? `
    <div class="section">
      <h2>Preferences</h2>
      <dl>${Object.entries(preferences).filter(([,v]) => v).map(([k,v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(String(v))}</dd>`).join("")}</dl>
    </div>` : ""}
    ${Object.keys(customization).length ? `
    <div class="section">
      <h2>Customisation requests</h2>
      <dl>${Object.entries(customization).filter(([,v]) => v).map(([k,v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(String(v))}</dd>`).join("")}</dl>
    </div>` : ""}
    ${footMeasurement?.fileName || footMeasurement?.estimatedSizeEu ? `
    <div class="section">
      <h2>Foot measurement</h2>
      <dl>
        ${footMeasurement.fileName ? `<dt>File</dt><dd>${escapeHtml(String(footMeasurement.fileName))}</dd>` : ""}
        ${footMeasurement.referenceObject ? `<dt>Reference</dt><dd>${escapeHtml(String(footMeasurement.referenceObject))}</dd>` : ""}
        ${footMeasurement.estimatedSizeEu ? `<dt>Est. EU size</dt><dd>${escapeHtml(String(footMeasurement.estimatedSizeEu))}</dd>` : ""}
      </dl>
    </div>` : ""}
  </div>
  <div class="footer">
    Reply to ${escapeHtml(order.customerName)} on WhatsApp: ${escapeHtml(order.customerPhone)}<br/>
    Or contact Adjoa directly: ${escapeHtml(CONTACT.whatsappDisplay)} · ${escapeHtml(CONTACT.email)}
  </div>
</div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
      // Keep the token out of Referer headers when images load.
      "Referrer-Policy": "no-referrer",
    },
  });
}

function safeParse(s: string | null): Record<string, unknown> {
  if (!s) return {};
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(d: Date): string {
  return d.toLocaleString("en-NG", { timeZone: "Africa/Lagos" });
}

function getBaseUrl(req: NextRequest): string {
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const host =
    req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "localhost";
  return `${proto}://${host}`;
}

// Map the design ID back to its image filename via the catalogue.
// Returns JUST the filename, e.g. "black-leather-mules-cork-footbed-01.png"
function getShoeImageFilename(designId: string): string | null {
  const design = CATALOGUE.find((d) => d.id === designId);
  if (design) {
    // image is like "/shoes/black-leather-mules-cork-footbed-01.png" — extract just the filename
    const parts = design.image.split("/");
    return parts[parts.length - 1] || null;
  }
  return null;
}
