import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/projects-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Side Projects",
  description: "Panda Zeng 工作之外做的 side projects，以及 GitHub 上的開源動態。",
  ...pageMeta("/projects/", "zh"),
};

export default function Projects() {
  return <ProjectsPage locale="zh" />;
}
