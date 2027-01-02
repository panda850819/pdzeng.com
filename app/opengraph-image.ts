import { coverImage } from "@/lib/og-cover";
import { OG_ALT, OG_SIZE } from "@/lib/site-meta";

export const dynamic = "force-static";
export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return coverImage("og-cover.png");
}
