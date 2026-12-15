import type { Metadata } from "next";
import { WorkWithMePage } from "@/components/pages/work-with-me-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "How I work",
  description: "Working with Panda Zeng on operations and AI adoption: how it starts, what the first month delivers, which teams it fits, and cost.",
  ...pageMeta("/work-with-me/", "en"),
};

export default function WorkWithMeEn() {
  return <WorkWithMePage locale="en" />;
}
