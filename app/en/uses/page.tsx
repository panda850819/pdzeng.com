import type { Metadata } from "next";
import { UsesPage } from "@/components/pages/uses-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Uses",
  description: "The services and tools Panda Zeng actually uses: infrastructure, development, an AI team and everyday tools, and what each is for.",
  ...pageMeta("/uses/", "en"),
};

export default function UsesEn() {
  return <UsesPage locale="en" />;
}
