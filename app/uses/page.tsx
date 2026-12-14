import type { Metadata } from "next";
import { UsesPage } from "@/components/pages/uses-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Uses",
  description: "Panda Zeng 實際在用的服務與工具：基礎設施、開發、AI 團隊與日常工具，每一項用來做什麼。",
  ...pageMeta("/uses/", "zh"),
};

export default function Uses() {
  return <UsesPage locale="zh" />;
}
