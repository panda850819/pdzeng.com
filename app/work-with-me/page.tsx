import type { Metadata } from "next";
import { WorkWithMePage } from "@/components/pages/work-with-me-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "合作方式",
  description: "和 Panda Zeng 合作營運與 AI 導入：怎麼開始、第一個月會看到什麼、適合什麼團隊、費用怎麼算。",
  ...pageMeta("/work-with-me/", "zh"),
};

export default function WorkWithMe() {
  return <WorkWithMePage locale="zh" />;
}
