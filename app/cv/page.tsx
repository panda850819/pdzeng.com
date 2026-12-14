import type { Metadata } from "next";
import { CvView } from "@/components/cv-view";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "履歷",
  description: "曾暐傑 Panda Zeng 的履歷：Web3 新創的營運、人事營運與產品開發經驗。",
  ...pageMeta("/cv/", "zh"),
};

export default function CvPage() {
  return <CvView lang="zh" />;
}
