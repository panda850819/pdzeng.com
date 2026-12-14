import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home-page";
import { pageMeta } from "@/lib/i18n";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-meta";

// Home only: OG/Twitter set in the root layout would override every child page's derived og:title
export const metadata: Metadata = {
  ...pageMeta("/", "zh"),
  openGraph: { title: SITE_TITLE, description: SITE_DESCRIPTION, url: "/", siteName: "Panda Zeng", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function Home() {
  return <HomePage locale="zh" />;
}
