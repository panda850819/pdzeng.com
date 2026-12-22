import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { NEON, OLIVE } from "@/lib/brand-colors";
import { OG_FONT_FILE, type OgCard } from "./og-cards";

const FONT = "Noto Sans TC";

export async function aiCostOgImage({ kicker, title, footer }: OgCard) {
  const font = await readFile(join(process.cwd(), OG_FONT_FILE));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, background: NEON }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "60px 72px",
            borderRadius: 28,
            background: OLIVE,
            color: NEON,
            fontFamily: FONT,
          }}
        >
          <div style={{ fontSize: 30, opacity: 0.75 }}>{kicker}</div>
          <div style={{ fontSize: title.length > 18 ? 64 : 76, lineHeight: 1.25 }}>{title}</div>
          <div style={{ fontSize: 26, opacity: 0.75 }}>{footer}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: FONT, data: font, weight: 700, style: "normal" }] },
  );
}
