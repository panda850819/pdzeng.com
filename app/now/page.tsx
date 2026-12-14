import type { Metadata } from "next";
import { NowPage } from "@/components/pages/now-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "現在",
  description: "Panda Zeng 最近在做的事：找下一份工作、減脂與跑步、英文、AI 團隊與投資。",
  ...pageMeta("/now/", "zh"),
};

export default function Now() {
  return <NowPage locale="zh" />;
}
