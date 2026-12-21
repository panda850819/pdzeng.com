import { AboutPage } from "@/components/pages/about-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(AboutPage, "en", "/about/", {
  title: "About",
  description: "Panda Zeng (Panda Tseng): runs company operations, in Web3 since 2018.",
});

export const metadata = page.metadata;
export default page.Page;
