import { SubstackPage } from "@/components/pages/substack-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(SubstackPage, "zh", "/substack/", {
  title: "熊貓隨口說",
  description: "Panda Zeng 在 Substack 寫的「熊貓隨口說」，從新到舊排列。",
});

export const metadata = page.metadata;
export default page.Page;
