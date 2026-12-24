import { WritingPage } from "@/components/pages/writing-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(WritingPage, "en", "/writing/", {
  title: "Notes: short posts on AI tools, work and life",
  description: "Short posts by Panda Zeng on AI tools, open-source finds, work and daily life. Newest first, each linking to the Telegram original, in Traditional Chinese.",
});

export const metadata = page.metadata;
export default page.Page;
