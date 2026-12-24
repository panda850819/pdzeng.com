import type { CSSProperties } from "react";
import Link from "next/link";
import { ExtLink } from "@/components/ext-link";
import { Icon } from "@/components/icon";
import { WritingTabs } from "@/components/writing-tabs";
import { HTML_LANG, copy, ui, type Locale } from "@/lib/i18n";
import { SUBSTACK_SUBSCRIBE } from "@/lib/site-links";
import { taipeiDate, unifiedWriting } from "@/lib/writing";

const dotted = (iso: string) => iso.replaceAll("-", ".");

const essays = unifiedWriting()
  .filter((item) => item.source === "substack")
  .map((item) => ({ ...item, date: taipeiDate(item.publishedAt) }));

export function SubstackPage({ locale }: { locale: Locale }) {
  const t = copy[locale].substack;
  return (
    <div className="page" lang={HTML_LANG[locale]}>
      <WritingTabs locale={locale} current="essays" />
      <header className="art-head">
        <h1 className="page-title art-title">
          <span className="art-title-line">
            <span>{ui[locale].essays}</span>
          </span>
          <span className="page-tagline art-sub">{t.sub}</span>
        </h1>
        <div className="art-aside">
          <p className="art-stat">
            {`${essays.length}${t.count}`}
            <br />
            {`${t.latest}${dotted(essays[0]?.date ?? "")}`}
          </p>
          <ExtLink className="art-subscribe" href={SUBSTACK_SUBSCRIBE} locale={locale}>
            {t.subscribe}
          </ExtLink>
        </div>
      </header>
      <ol className="art-list">
        {essays.map((post, i) => (
          <li key={post.url} style={{ "--i": Math.min(i, 7) } as CSSProperties}>
            <Link className="art-row" href={post.url}>
              <span className="art-no" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="art-main">
                <span className="art-name" lang="zh-Hant">
                  {post.title}
                </span>
                {post.description && (
                  <span className="art-desc" lang="zh-Hant">
                    {post.description}
                  </span>
                )}
                <time className="art-date" dateTime={post.date}>
                  {dotted(post.date)}
                </time>
              </span>
              <Icon name="arrow-right" className="art-arrow" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
