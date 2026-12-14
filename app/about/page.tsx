import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "關於",
  description: "Panda Zeng（Panda Tseng）：做公司營運，2018 年進 Web3。",
  ...pageMeta("/about/", "zh"),
};

export default function About() {
  return <AboutPage locale="zh" />;
}
