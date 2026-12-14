import type { Metadata } from "next";
import { WritingPage } from "@/components/pages/writing-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "隨口說",
  description: "Panda Zeng 在 Telegram 和 X 上的短貼，連回原文。",
  ...pageMeta("/writing/", "zh"),
};

export default function Writing() {
  return <WritingPage locale="zh" />;
}
