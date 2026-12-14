import { ImageResponse } from "next/og";
import { GLYPH } from "@/components/signature";
import { OG_ALT } from "@/lib/site-meta";

export const dynamic = "force-static";
export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex equivalents of the site tokens (satori has no oklch): --olive, --neon.
const OLIVE = "#282c20";
const NEON = "#b6f36a";

// Signature only: no text, so no font is loaded
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, background: NEON }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 28,
            background: OLIVE,
          }}
        >
          <svg width="860" height="357" viewBox="-80 30 650 270">
            <path d={GLYPH} fill={NEON} />
            <path d="M-50 286C140 270 360 252 566 226" fill="none" stroke={NEON} strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    ),
    size,
  );
}
