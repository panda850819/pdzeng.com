import { AboutPage } from "@/components/pages/about-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(AboutPage, "zh", "/about/", {
  title: "關於",
  description: "Panda Zeng（Panda Tseng）：做公司營運，2018 年進 Web3。",
});

export const metadata = page.metadata;
export default page.Page;
