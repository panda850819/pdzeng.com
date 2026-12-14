import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "About",
  description: "Panda Zeng (Panda Tseng): runs company operations, in Web3 since 2018.",
  ...pageMeta("/about/", "en"),
};

export default function AboutEn() {
  return <AboutPage locale="en" />;
}
