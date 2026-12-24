import { CvView } from "@/components/cv-view";
import { localePage } from "@/lib/locale-page";

const page = localePage(CvView, "en", "/cv/", {
  title: "CV",
  description: "Panda Tseng — operations, people & ops, and product building at Web3 startups since 2018.",
});

export const metadata = page.metadata;
export default page.Page;
