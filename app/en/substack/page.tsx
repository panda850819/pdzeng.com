import { SubstackPage } from "@/components/pages/substack-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(SubstackPage, "en", "/substack/", {
  title: "Essays",
  description: "Panda Zeng's long-form essays on Substack (熊貓隨口說), newest first.",
});

export const metadata = page.metadata;
export default page.Page;
