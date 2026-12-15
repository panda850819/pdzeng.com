import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/projects-page";
import { pageMeta } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Side projects",
  description: "Side projects Panda Zeng has built outside work, plus open-source activity on GitHub.",
  ...pageMeta("/projects/", "en"),
};

export default function ProjectsEn() {
  return <ProjectsPage locale="en" />;
}
