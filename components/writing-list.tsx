"use client";

import { Icon } from "@/components/icon";
import { useEffect, useState } from "react";
import type { WritingPreview } from "@/lib/writing";
import { feedPagePath, type FeedItem, type FeedPage } from "@/lib/writing-feed";
import { formatDate, splitXCopy, telegramNote, writingHeadline } from "@/lib/writing-display";
import { NewTabNote } from "@/components/ext-link";
import { ui, type Locale } from "@/lib/i18n";


type View = "list" | "grid";

function ItemLink({ item, className, children, locale }: { item: FeedItem; className: string; children: React.ReactNode; locale: Locale }) {
  return (
    <a href={item.url} target="_blank" rel="noreferrer" className={className}>
      {children}
      <NewTabNote locale={locale} />
    </a>
  );
}

function PreviewImage({ preview, className = "aspect-[16/9]" }: { preview?: WritingPreview; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!preview?.imageUrl) return null;
  if (failed) return null;
  return (
    <div className={`${className} overflow-hidden`}>
      <img
        src={preview.imageUrl}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-(--duration-slow) [@media(hover:hover)]:group-hover:scale-[1.02]"
      />
    </div>
  );
}

function ItemDate({ item, className = "" }: { item: FeedItem; className?: string }) {
  return (
    <time dateTime={item.publishedAt} className={`text-xs text-faint tabular-nums ${className}`}>
      {formatDate(item.publishedAt)}
    </time>
  );
}

function CompactPreview({ preview, showImage = true, primary = false, excludeText = "" }: { preview: WritingPreview; showImage?: boolean; primary?: boolean; excludeText?: string }) {
  return (
    <div className={`mt-3 grid gap-3 ${showImage && preview.imageUrl ? "grid-cols-[minmax(0,1fr)_5.5rem]" : ""}`}>
      <div className="min-w-0">
        {preview.title && preview.title !== excludeText && (
          <p className={`line-clamp-2 ${primary ? "text-base text-ink" : "text-sm text-muted"}`}>{preview.title}</p>
        )}
        {preview.description && preview.description !== excludeText && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{preview.description}</p>}
      </div>
      {showImage && preview.imageUrl && <PreviewImage preview={preview} className="aspect-square rounded-sm" />}
    </div>
  );
}

export function GridCard({ item }: { item: FeedItem }) {
  if (item.source === "telegram") {
    const headline = writingHeadline(item);
    return (
      <div className="flex h-full flex-col p-6">
        <ItemDate item={item} />
        <h2 lang="zh" className="mt-3 line-clamp-4 whitespace-pre-line text-base leading-relaxed text-ink">{headline}</h2>
        {item.preview && <CompactPreview preview={item.preview} excludeText={headline} />}
      </div>
    );
  }

  const copy = splitXCopy(item);
  const isQuote = Boolean(item.preview && (item.preview.title || item.preview.description));
  return (
    <div className="flex h-full flex-col p-6">
      <ItemDate item={item} />
      <h2 lang="zh" className="mt-3 line-clamp-4 whitespace-pre-line text-base font-medium leading-relaxed text-ink">{copy.headline}</h2>
      {copy.body && <p lang="zh" className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-muted">{copy.body}</p>}
      {isQuote && item.preview ? (
        <CompactPreview preview={item.preview} />
      ) : item.preview?.imageUrl ? (
        <PreviewImage preview={item.preview} className="mt-4 aspect-[2/1] rounded-md" />
      ) : null}
    </div>
  );
}

function ListRow({ item, locale }: { item: FeedItem; locale: Locale }) {
  const note = item.source === "telegram" ? telegramNote(item) : "";
  const xCopy = item.source === "x" ? splitXCopy(item) : null;
  const continuation = xCopy?.body || item.description;
  const showCompactPreview = Boolean(item.preview && (item.source === "telegram" || item.preview.title || item.preview.description));
  const showHeading = item.source !== "telegram" || Boolean(note) || !item.preview;

  return (
    <ItemLink item={item} locale={locale} className="group grid gap-3 py-6 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-6">
      <ItemDate item={item} className="sm:pt-1" />
      <div className={`min-w-0 ${item.preview?.imageUrl ? "grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]" : ""}`}>
        <div className="min-w-0">
          {showHeading && (
            <h2 lang={item.locale === "zh-TW" ? "zh" : "en"} className="break-words text-base font-medium leading-relaxed text-ink transition-colors duration-(--duration-fast) [@media(hover:hover)]:group-hover:text-bamboo">
              {item.source === "telegram" ? note || item.title : xCopy?.headline || item.title}
            </h2>
          )}
          {item.source !== "telegram" && continuation && (
            <p lang="zh" className="mt-1 line-clamp-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-muted">{continuation}</p>
          )}
          {showCompactPreview && item.preview && <CompactPreview preview={item.preview} showImage={false} primary={!note && item.source === "telegram"} />}
        </div>
        {item.preview?.imageUrl && <PreviewImage preview={item.preview} className="aspect-[4/3] w-28 rounded-md sm:w-full" />}
      </div>
    </ItemLink>
  );
}

export function WritingList({ firstPage, pageCount, locale = "zh" }: { firstPage: FeedItem[]; pageCount: number; locale?: Locale }) {
  const t = ui[locale].feed;
  const [view, setView] = useState<View>("list");
  const [visible, setVisible] = useState(firstPage);
  const [loadedPages, setLoadedPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedView = localStorage.getItem("writing-view");
    if (savedView === "grid" || savedView === "list") setView(savedView);
  }, []);

  const switchView = (next: View) => {
    setView(next);
    localStorage.setItem("writing-view", next);
  };

  const loadMore = async () => {
    setLoading(true);
    const page = await fetch(feedPagePath(loadedPages))
      .then((res) => (res.ok ? (res.json() as Promise<FeedPage>) : null))
      .catch(() => null);
    setLoading(false);
    if (!page) return;
    setVisible((current) => [...current, ...page.items]);
    setLoadedPages((count) => count + 1);
  };

  return (
    <div className="mt-8">
      <div className="hidden justify-end sm:flex">
        <div className="flex gap-1" role="group" aria-label={t.view}>
          <button
            onClick={() => switchView("list")}
            aria-pressed={view === "list"}
            aria-label={t.list}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-(--duration-fast) active:scale-95 ${
              view === "list" ? "bg-surface-strong text-ink" : "text-faint [@media(hover:hover)]:hover:text-ink"
            }`}
          >
            <Icon name="list" />
          </button>
          <button
            onClick={() => switchView("grid")}
            aria-pressed={view === "grid"}
            aria-label={t.grid}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-(--duration-fast) active:scale-95 ${
              view === "grid" ? "bg-surface-strong text-ink" : "text-faint [@media(hover:hover)]:hover:text-ink"
            }`}
          >
            <Icon name="grid" />
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-muted">{t.empty}</p>
      ) : view === "grid" ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {visible.map((item) => (
            <li key={item.id}>
              <ItemLink item={item} locale={locale} className="bg-surface group flex h-full flex-col overflow-hidden rounded-lg transition-colors duration-(--duration-fast) [@media(hover:hover)]:hover:bg-surface">
                <GridCard item={item} />
              </ItemLink>
            </li>
          ))}
        </ul>
      ) : (
        <ul>
          {visible.map((item) => (
            <li key={item.id} className="border-b border-line">
              <ListRow item={item} locale={locale} />
            </li>
          ))}
        </ul>
      )}

      {loadedPages < pageCount && (
        <button
          onClick={loadMore}
          disabled={loading}
          aria-busy={loading}
          className="bg-surface mt-8 w-full rounded-lg py-3 text-sm text-muted transition-colors duration-(--duration-fast) active:scale-[0.99] [@media(hover:hover)]:hover:text-ink"
        >
          {t.more}
        </button>
      )}
    </div>
  );
}
