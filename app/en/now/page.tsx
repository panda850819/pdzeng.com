import type { Metadata } from "next";
import { NowPage } from "@/components/pages/now-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Now",
  description: "What Panda Zeng is doing lately: looking for the next role, cutting fat and running, English, an AI team and investing.",
  ...pageMeta("/now/", "en"),
};

export default function NowEn() {
  return <NowPage locale="en" />;
}
