import { calculatorCard } from "@/lib/ai-cost/og-cards";
import { aiCostOgImage } from "@/lib/ai-cost/og-image";
import { CALCULATOR } from "@/lib/ai-cost/questions";

export const dynamic = "force-static";
export const alt = `${CALCULATOR.title} · pdzeng.com`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return aiCostOgImage(calculatorCard);
}
