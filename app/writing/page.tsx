import { WritingPage } from "@/components/pages/writing-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WritingPage, "zh", "/writing/", {
  title: "隨口說：AI 工具、工作與生活的短貼",
  description: "Panda Zeng 隨手寫下的短貼：AI 工具、看到的開源專案、工作與生活的想法。從新到舊，每則連回 Telegram 原文。",
});

export const metadata = page.metadata;
export default page.Page;
