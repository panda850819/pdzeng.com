import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home-page";
import { pageMeta } from "@/lib/i18n";
import { SITE_DESCRIPTION_EN, SITE_TITLE_EN } from "@/lib/site-meta";

const meta = pageMeta("/", "en");
export const metadata: Metadata = {
  title: { absolute: SITE_TITLE_EN },
  description: SITE_DESCRIPTION_EN,
  alternates: meta.alternates,
  openGraph: { ...meta.openGraph, title: SITE_TITLE_EN, description: SITE_DESCRIPTION_EN },
  twitter: { card: "summary_large_image", title: SITE_TITLE_EN, description: SITE_DESCRIPTION_EN },
};

export default function HomeEn() {
  return <HomePage locale="en" />;
}
