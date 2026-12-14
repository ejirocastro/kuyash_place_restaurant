import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Default share image for every page (link previews on WhatsApp, X, Facebook, iMessage…).
// Generated at build time from the brand logo; a page can override it with its own opengraph-image.
export const alt = "Kuyash Place — Tastefully Classy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/images/brand/kuyash.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0F0F0F 0%, #1A1A1A 60%, #3a0610 100%)",
          color: "#FFFFFF",
        }}
      >
        {/* The logo already carries the name and tagline; the PNG has generous padding, hence the large box */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={560} height={560} alt="" style={{ objectFit: "contain", marginTop: -40 }} />
        <div
          style={{
            marginTop: -90,
            fontSize: 26,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          Dine in · Reserve · Order online · Catering
        </div>
      </div>
    ),
    { ...size }
  );
}
