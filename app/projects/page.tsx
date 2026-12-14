import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/projects-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "專案",
  description: "Panda Zeng 做過的專案，以及 GitHub 上的開源動態。",
  ...pageMeta("/projects/", "zh"),
};

export default function Projects() {
  return <ProjectsPage locale="zh" />;
}
