import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt =
  "Feets by Adjoa — bespoke handcrafted footwear from Port Harcourt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social link preview card.
 *
 * Most traffic to this site arrives through WhatsApp and Instagram, where the
 * preview image is the first thing anyone sees.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #5b3a1f 0%, #2a1f15 100%)",
          color: "#faf5eb",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "999px",
              background: "#c8553d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
            }}
          >
            👣
          </div>
          <div
            style={{
              fontSize: "26px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              opacity: 0.85,
            }}
          >
            Feets by Adjoa
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "82px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            Bespoke footwear,
          </div>
          <div
            style={{
              fontSize: "82px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              color: "#e8a87c",
            }}
          >
            made to your feet.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: "28px",
            opacity: 0.8,
          }}
        >
          <div style={{ display: "flex" }}>
            Handcrafted in Port Harcourt, Nigeria
          </div>
          <div style={{ display: "flex", color: "#e8a87c" }}>
            @feetsbyadjoa
          </div>
        </div>
      </div>
    ),
    size
  );
}
