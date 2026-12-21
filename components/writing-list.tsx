"use client";

import { Icon } from "@/components/icon";
import { useEffect, useState } from "react";
import type { WritingPreview } from "@/lib/writing";
import { feedPagePath, type FeedItem, type FeedPage } from "@/lib/writing-feed";
import { formatDate, telegramNote, writingHeadline } from "@/lib/writing-display";
import { postImageFor, sourceCardFor } from "@/lib/link-preview";
import { NewTabNote } from "@/components/ext-link";
import { ui, type Locale } from "@/lib/i18n";


type View = "list" | "grid";

function PostLink({ item, locale, children }: { item: FeedItem; locale: Locale; children?: React.ReactNode }) {
  return (
    <a href={item.url} target="_blank" rel="noreferrer" className="post-link">
      {children ?? <span className="sr-only">{ui[locale].feed.openPost}</span>}
      <NewTabNote locale={locale} />
    </a>
  );
}

function PreviewImage({ preview, className = "aspect-[16/9]", zoom = true }: { preview?: WritingPreview; className?: string; zoom?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!preview?.imageUrl) return null;
  if (failed) return null;
  return (
    <div className={`${className} pointer-events-none overflow-hidden`}>
      <img
        src={preview.imageUrl}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${zoom ? "transition-transform duration-(--duration-slow) [@media(hover:hover)]:group-hover:scale-[1.02]" : ""}`}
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

function SourceCard({ preview, locale, primary = false, excludeText = "" }: { preview: WritingPreview; locale: Locale; primary?: boolean; excludeText?: string }) {
  const title = preview.title !== preview.siteName && preview.title !== excludeText ? preview.title : "";
  const description = preview.description !== excludeText ? preview.description : "";
  return (
    <a
      href={preview.targetUrl}
      target="_blank"
      rel="noreferrer"
      className={`source-card mt-3 grid gap-3 rounded-md border border-line p-3 transition-colors duration-(--duration-fast) [@media(hover:hover)]:hover:bg-surface-strong ${preview.imageUrl ? "grid-cols-[minmax(0,1fr)_5.5rem]" : ""}`}
    >
      <span className="flex min-w-0 flex-col justify-center">
        <span className="flex min-w-0 items-center gap-1 text-xs text-muted">
          <span className="truncate">{preview.siteName}</span>
          <Icon name="arrow-up-right" className="h-3 w-3 shrink-0" />
        </span>
        {title && <span className={`mt-1 line-clamp-2 ${primary ? "text-base text-ink" : "text-sm text-ink"}`}>{title}</span>}
        {description && <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{description}</span>}
      </span>
      {preview.imageUrl && <PreviewImage preview={preview} className="aspect-square rounded-sm" zoom={false} />}
      <NewTabNote locale={locale} />
    </a>
  );
}

export function GridCard({ item, locale = "zh" }: { item: FeedItem; locale?: Locale }) {
  const note = telegramNote(item);
  const card = sourceCardFor(item);
  const postImage = card && postImageFor(item);
  const headline = card ? note : writingHeadline(item);
  return (
    <div className="flex h-full flex-col p-6">
      <ItemDate item={item} />
      {headline ? (
        <h2 lang="zh" className="post-title mt-3 line-clamp-4 whitespace-pre-line text-base leading-relaxed text-ink">
          <PostLink item={item} locale={locale}>{headline}</PostLink>
        </h2>
      ) : (
        <PostLink item={item} locale={locale} />
      )}
      {postImage && <PreviewImage preview={postImage} className="mt-3 aspect-[16/9] rounded-sm" />}
      {card ? (
        <SourceCard preview={card} locale={locale} primary={!note} excludeText={headline} />
      ) : (
        item.preview && <CompactPreview preview={item.preview} excludeText={headline} />
      )}
    </div>
  );
}

function ListRow({ item, locale }: { item: FeedItem; locale: Locale }) {
  const note = telegramNote(item);
  const card = sourceCardFor(item);
  const showHeading = Boolean(note) || !item.preview;
  const postImage = postImageFor(item);
  const sideImage = postImage?.imageUrl;

  return (
    <div className="post-card group grid gap-3 py-6 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-6">
      <ItemDate item={item} className="sm:pt-1" />
      <div className={`min-w-0 ${sideImage ? "grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]" : ""}`}>
        <div className="min-w-0">
          {showHeading ? (
            <h2 lang={item.locale === "zh-TW" ? "zh" : "en"} className="post-title break-words text-base font-medium leading-relaxed text-ink transition-colors duration-(--duration-fast)">
              <PostLink item={item} locale={locale}>{note || item.title}</PostLink>
            </h2>
          ) : (
            <PostLink item={item} locale={locale} />
          )}
          {card ? (
            <SourceCard preview={card} locale={locale} primary={!note} />
          ) : (
            item.preview && <CompactPreview preview={item.preview} showImage={false} primary={!note} />
          )}
        </div>
        {sideImage && <PreviewImage preview={postImage} className="aspect-[4/3] w-28 rounded-md sm:w-full" />}
      </div>
    </div>
  );
}

export function WritingList({ firstPage, pageCount, locale = "zh" }: { firstPage: readonly FeedItem[]; pageCount: number; locale?: Locale }) {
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
              <div className="post-card bg-surface group flex h-full flex-col overflow-hidden rounded-lg">
                <GridCard item={item} locale={locale} />
              </div>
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
