import type { Metadata } from "next";
import { AiCostPage } from "@/components/pages/ai-cost-page";
import { CALCULATOR } from "@/lib/ai-cost/questions";
import { FEED_ALTERNATES } from "@/lib/site-meta";

const { title, description, path } = CALCULATOR;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path, types: FEED_ALTERNATES },
  openGraph: { title, description, url: path, siteName: "Panda Zeng", locale: "zh_TW", type: "website" },
};

export default function Page() {
  return <AiCostPage />;
}
