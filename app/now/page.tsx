import { NowPage } from "@/components/pages/now-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(NowPage, "zh", "/now/", {
  title: "現在",
  description: "Panda Zeng 最近在做的事：找下一份工作、減脂與跑步、英文、AI 團隊與投資。",
});

export const metadata = page.metadata;
export default page.Page;
