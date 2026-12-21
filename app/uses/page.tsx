import { UsesPage } from "@/components/pages/uses-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(UsesPage, "zh", "/uses/", {
  title: "Uses",
  description: "Panda Zeng 實際在用的服務與工具：基礎設施、開發、AI 團隊與日常工具，每一項用來做什麼。",
});

export const metadata = page.metadata;
export default page.Page;
