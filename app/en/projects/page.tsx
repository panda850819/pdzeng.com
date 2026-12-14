import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/projects-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects Panda Zeng has built, plus open-source activity on GitHub.",
  ...pageMeta("/projects/", "en"),
};

export default function ProjectsEn() {
  return <ProjectsPage locale="en" />;
}
