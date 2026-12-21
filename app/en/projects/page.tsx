import { ProjectsPage } from "@/components/pages/projects-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(ProjectsPage, "en", "/projects/", {
  title: "Side projects",
  description: "Side projects Panda Zeng has built outside work, plus open-source activity on GitHub.",
});

export const metadata = page.metadata;
export default page.Page;
