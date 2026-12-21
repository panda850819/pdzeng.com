import type { Metadata } from "next";
import type { ComponentType } from "react";
import { pageMeta, type Locale } from "@/lib/i18n";

type PageText = { title: string; description: string };

export function localePage(Body: ComponentType<{ locale: Locale }>, locale: Locale, zhPath: string, text: PageText) {
  const metadata: Metadata = { ...text, ...pageMeta(zhPath, locale) };
  const Page = () => <Body locale={locale} />;
  return { metadata, Page };
}
