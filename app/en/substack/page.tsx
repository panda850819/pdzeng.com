import type { Metadata } from "next";
import { SubstackPage } from "@/components/pages/substack-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Essays",
  description: "Panda Zeng's long-form essays on Substack (熊貓隨口說), newest first.",
  ...pageMeta("/substack/", "en"),
};

export default function SubstackEn() {
  return <SubstackPage locale="en" />;
}
