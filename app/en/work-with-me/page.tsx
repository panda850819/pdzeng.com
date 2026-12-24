import { WorkWithMePage } from "@/components/pages/work-with-me-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WorkWithMePage, "en", "/work-with-me/", {
  title: "Work with me",
  description: "Working with Panda Zeng on operations and AI adoption: how it starts, what the first month delivers, which teams it fits, and cost.",
});

export const metadata = page.metadata;
export default page.Page;
