import Link from "next/link";
import { HTML_LANG, copy, type Locale } from "@/lib/i18n";
import { nowByLocale, nowUpdated } from "@/lib/now-data";

export function NowPage({ locale }: { locale: Locale }) {
  const t = copy[locale].now;
  return (
    <div className="page page-read" lang={HTML_LANG[locale]}>
      <h1 className="page-title font-display text-2xl font-bold">
        {t.title}
        <span className="page-tagline">{t.tagline}</span>
      </h1>
      <p className="now-updated tabular-nums">{`${t.updated}${nowUpdated}`}</p>

      <ul className="now-list">
        {nowByLocale[locale].map((n) => (
          <li key={n.title}>
            <h2 className="now-item">{n.title}</h2>
            <p>
              {n.detail}
              {n.link && (
                <>
                  {" "}
                  <Link href={n.link.href}>{n.link.label} →</Link>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
