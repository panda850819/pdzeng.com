import type { Metadata } from "next";
import { SubstackPage } from "@/components/pages/substack-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "熊貓隨口說",
  description: "Panda Zeng 在 Substack 寫的「熊貓隨口說」，從新到舊排列。",
  ...pageMeta("/substack/", "zh"),
};

export default function Substack() {
  return <SubstackPage locale="zh" />;
}
