import { ImageResponse } from "next/og";
import { NEON, OLIVE } from "@/lib/brand-colors";

const FONT = "Noto Sans TC";
const TRUETYPE_AGENT = "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";

async function notoSansTc(text: string): Promise<ArrayBuffer> {
  const api = `https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@700&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(api, { headers: { "User-Agent": TRUETYPE_AGENT } })).text();
  const file = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!file) throw new Error(`${FONT}: Google Fonts returned no TrueType file for the OG image`);
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${FONT}: font download failed with ${res.status}`);
  return res.arrayBuffer();
}

export async function aiCostOgImage({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const font = await notoSansTc(`${kicker}${title}${footer}`);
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
