import type { Metadata } from "next";
import { CvView } from "@/components/cv-view";

export const metadata: Metadata = {
  title: "履歷",
  description: "曾暐傑 Panda Zeng 的履歷：Web3 新創的營運、人事營運與產品開發經驗。",
  alternates: { canonical: "/cv/", languages: { "zh-Hant": "/cv/", en: "/cv/en/" } },
};

export default function CvPage() {
  return <CvView lang="zh" />;
}
