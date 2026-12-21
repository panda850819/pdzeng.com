import { UsesPage } from "@/components/pages/uses-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(UsesPage, "en", "/uses/", {
  title: "Uses",
  description: "The services and tools Panda Zeng actually uses: infrastructure, development, an AI team and everyday tools, and what each is for.",
});

export const metadata = page.metadata;
export default page.Page;
