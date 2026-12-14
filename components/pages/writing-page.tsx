import { ExtLink } from "@/components/ext-link";
import { WritingList } from "@/components/writing-list";
import { WritingTabs } from "@/components/writing-tabs";
import { HTML_LANG, copy, ui, type Locale } from "@/lib/i18n";
import { feedPages } from "@/lib/writing-feed-pages";
import sources from "@/content/writing-sources.json";

const count = sources.telegram.length + sources.x.length;

export function WritingPage({ locale }: { locale: Locale }) {
  const pages = feedPages();
  const t = copy[locale].writing;
  const tg = (
    <ExtLink href="https://t.me/pdzeng_talk" locale={locale}>
      @pdzeng_talk
    </ExtLink>
  );
  const x = (
    <ExtLink href="https://x.com/pdzeng" locale={locale}>
      @pdzeng
    </ExtLink>
  );
  return (
    <div className="page writing-page" lang={HTML_LANG[locale]}>
      <WritingTabs locale={locale} current="posts" />
      <header className="art-head">
        <div className="art-title">
          <h1 className="page-title">
            <span className="art-title-line">
              <span>{ui[locale].posts}</span>
            </span>
          </h1>
          <p className="art-sub art-lede">
            {t.lede[0]}
            {tg}
            {t.lede[1]}
            {x}
            {t.lede[2]}
          </p>
        </div>
        <div className="art-aside">
          <p className="art-stat">{`${count}${t.count}`}</p>
        </div>
      </header>
      <WritingList firstPage={pages[0] ?? []} pageCount={pages.length} locale={locale} />
    </div>
  );
}
