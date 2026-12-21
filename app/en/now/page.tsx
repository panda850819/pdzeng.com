import { NowPage } from "@/components/pages/now-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(NowPage, "en", "/now/", {
  title: "Now",
  description: "What Panda Zeng is doing lately: looking for the next role, cutting fat and running, English, an AI team and investing.",
});

export const metadata = page.metadata;
export default page.Page;
