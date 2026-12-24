import { SubstackPage } from "@/components/pages/substack-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(SubstackPage, "zh", "/substack/", {
  title: "文章：管理、工作與 AI 的長文",
  description: "Panda Zeng 的長文：1 on 1 與管理、離職與年度回顧、自己搭 AI agent 的紀錄。全文都在站上讀，也可以到 Substack 訂閱「熊貓隨口說」。",
});

export const metadata = page.metadata;
export default page.Page;
