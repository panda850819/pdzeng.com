import type { Metadata } from "next";
import { WritingPage } from "@/components/pages/writing-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Notes",
  description: "Panda Zeng's short posts on Telegram and X, each linking back to the original.",
  ...pageMeta("/writing/", "en"),
};

export default function WritingEn() {
  return <WritingPage locale="en" />;
}
