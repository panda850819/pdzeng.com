import { coverImage } from "@/lib/og-cover";
import { OG_ALT_EN, OG_SIZE } from "@/lib/site-meta";

export const dynamic = "force-static";
export const alt = OG_ALT_EN;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return coverImage("og-cover-en.png");
}
