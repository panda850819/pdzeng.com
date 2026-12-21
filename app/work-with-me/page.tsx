import { WorkWithMePage } from "@/components/pages/work-with-me-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WorkWithMePage, "zh", "/work-with-me/", {
  title: "合作方式",
  description: "和 Panda Zeng 合作營運與 AI 導入：怎麼開始、第一個月會看到什麼、適合什麼團隊、費用怎麼算。",
});

export const metadata = page.metadata;
export default page.Page;
