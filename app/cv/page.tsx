import { CvView } from "@/components/cv-view";
import { localePage } from "@/lib/locale-page";

const page = localePage(CvView, "zh", "/cv/", {
  title: "履歷",
  description: "曾暐傑 Panda Tseng 的履歷：Web3 新創的營運、人資與 AI 導入經驗。",
});

export const metadata = page.metadata;
export default page.Page;
