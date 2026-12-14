import type { Metadata } from "next";
import { CvView } from "@/components/cv-view";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "CV",
  description: "Panda Zeng — operations, people & ops, and product building at Web3 startups since 2018.",
  ...pageMeta("/cv/", "en"),
};

export default function CvEnPage() {
  return <CvView lang="en" />;
}
