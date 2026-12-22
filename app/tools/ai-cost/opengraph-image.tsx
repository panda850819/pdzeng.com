import { aiCostOgImage } from "@/lib/ai-cost/og-image";
import { pricesUpdatedAt } from "@/lib/ai-cost/prices";
import { CALCULATOR } from "@/lib/ai-cost/questions";

export const dynamic = "force-static";
export const alt = `${CALCULATOR.title} · pdzeng.com`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return aiCostOgImage({ kicker: "ChatGPT・Claude 月費 vs API", title: CALCULATOR.title, footer: `pdzeng.com · 價格更新於 ${pricesUpdatedAt}` });
}
