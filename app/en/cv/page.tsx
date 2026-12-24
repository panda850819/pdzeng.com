import { CvView } from "@/components/cv-view";
import { localePage } from "@/lib/locale-page";

const page = localePage(CvView, "en", "/cv/", {
  title: "CV",
  description: "Panda Tseng — operations, people & ops, and AI adoption at Web3 startups.",
});

export const metadata = page.metadata;
export default page.Page;
