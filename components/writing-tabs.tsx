import Link from "next/link";
import { localize, ui, type Locale } from "@/lib/i18n";

export function WritingTabs({ locale, current }: { locale: Locale; current: "essays" | "posts" }) {
  const t = ui[locale];
  const tabs = [
    { key: "essays", href: localize("/substack/", locale), label: t.essays },
    { key: "posts", href: localize("/writing/", locale), label: t.posts },
  ] as const;
  return (
    <nav className="wtabs" aria-label={t.writingTabs}>
      {tabs.map((tab) => (
        <Link key={tab.key} href={tab.href} aria-current={tab.key === current ? "page" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
