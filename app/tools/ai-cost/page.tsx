import type { Metadata } from "next";
import { AiCostPage } from "@/components/pages/ai-cost-page";
import { pricesUpdatedAt } from "@/lib/ai-cost/prices";
import { CALCULATOR } from "@/lib/ai-cost/questions";
import { FEED_ALTERNATES } from "@/lib/site-meta";

const description = `ChatGPT、Claude 的訂閱方案跟直接用 API，每月哪個便宜？選用量和模型，算出每個方案從幾次開始比 API 便宜。價格附官方來源，更新於 ${pricesUpdatedAt}。`;

export const metadata: Metadata = {
  title: CALCULATOR.title,
  description,
  alternates: { canonical: CALCULATOR.path, types: FEED_ALTERNATES },
  openGraph: { title: CALCULATOR.title, description, url: CALCULATOR.path, siteName: "Panda Zeng", locale: "zh_TW", type: "website" },
};

export default function Page() {
  return <AiCostPage />;
}
