import { WritingPage } from "@/components/pages/writing-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WritingPage, "zh", "/writing/", {
  title: "隨口說",
  description: "Panda Zeng 在 Telegram 上的短貼，連回原文。",
});

export const metadata = page.metadata;
export default page.Page;
