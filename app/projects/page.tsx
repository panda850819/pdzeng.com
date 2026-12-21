import { ProjectsPage } from "@/components/pages/projects-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(ProjectsPage, "zh", "/projects/", {
  title: "Side Projects",
  description: "Panda Zeng 工作之外做的 side projects，以及 GitHub 上的開源動態。",
});

export const metadata = page.metadata;
export default page.Page;
