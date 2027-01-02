import { readFileSync } from "node:fs";
import { join } from "node:path";
import { OG_ALT, OG_SIZE } from "@/lib/site-meta";

export const dynamic = "force-static";
export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  const cover = readFileSync(join(process.cwd(), "lib/og-cover.png"));
  return new Response(new Uint8Array(cover), { headers: { "Content-Type": contentType } });
}
