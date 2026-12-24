import { SubstackPage } from "@/components/pages/substack-page";
import { localePage } from "@/lib/locale-page";

const page = localePage(SubstackPage, "en", "/substack/", {
  title: "Essays: long reads on management, work and AI",
  description: "Essays by Panda Zeng on one-on-ones and management, leaving a job, yearly reviews and building an AI agent setup. Read in full here, in Traditional Chinese, or subscribe on Substack (熊貓隨口說).",
});

export const metadata = page.metadata;
export default page.Page;
