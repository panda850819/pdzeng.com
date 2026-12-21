import { WritingPage } from "@/components/pages/writing-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WritingPage, "en", "/writing/", {
  title: "Notes",
  description: "Panda Zeng's short posts on Telegram, each linking back to the original.",
});

export const metadata = page.metadata;
export default page.Page;
