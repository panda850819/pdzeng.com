import sources from "../content/writing-sources.json";
import essaySlugs from "./essay-slugs.json";
import substackOriginals from "./substack-originals.json";
import { sourceCardFromText } from "@/lib/link-preview";

type WritingSource = "substack" | "telegram";
type WritingCategory = "writing" | "murmurtalk";

export type WritingPreview = {
  targetUrl: string;
  siteName: string;
  title: string;
  description: string;
  imageUrl?: string;
};

export type UnifiedWritingItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  locale: string;
  source: WritingSource;
  category: WritingCategory;
  external: boolean;
  sourceUrl: string;
  preview?: WritingPreview;
};

const SUBSTACK_POST = /^https:\/\/pdzeng\.substack\.com\/p\/([^/?#]+)\/?$/;
const namedSlugBySubstackUrl = new Map(
  [...Object.entries(substackOriginals), ...Object.entries(essaySlugs)].map(([slug, url]) => [url, slug]),
);

export const essaySlug = (substackUrl: string) => {
  const named = namedSlugBySubstackUrl.get(substackUrl);
  if (named) return named;
  const post = SUBSTACK_POST.exec(substackUrl);
  if (!post) throw new Error(`Not a pdzeng.substack.com post URL: ${substackUrl}`);
  return post[1];
};

export const essayPath = (substackUrl: string) => `/writing/${essaySlug(substackUrl)}/`;

const taipeiDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Taipei",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const taipeiDate = (iso: string) => taipeiDay.format(new Date(iso));

const canonicalUrl = (url: string) => {
  if (url.startsWith("/")) return url.replace(/\/$/, "");
  const parsed = new URL(url);
  parsed.hash = "";
  parsed.search = "";
  return `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname}`.replace(/\/$/, "").toLowerCase();
};

const substackItems: UnifiedWritingItem[] = sources.substack.map((item) => ({
    id: `substack:${item.id}`,
    title: item.title,
    description: item.description,
    url: essayPath(item.url),
    publishedAt: item.publishedAt,
    locale: "zh-TW",
    source: "substack" as const,
    category: "writing" as const,
    external: false,
    sourceUrl: item.url,
    preview: item.preview,
  }));

const telegramItems: UnifiedWritingItem[] = sources.telegram.map((item) => ({
    id: `telegram:${item.id}`,
    title: item.description || item.title,
    description: "",
    url: item.url,
    publishedAt: item.publishedAt,
    locale: "zh-TW",
    source: "telegram" as const,
    category: "murmurtalk" as const,
    external: true,
    sourceUrl: item.url,
    preview: item.preview ?? sourceCardFromText(item.description || item.title),
  }));

const deduplicateByUrl = (items: UnifiedWritingItem[]) => {
  const seenUrls = new Set<string>();
  return items.filter((item) => {
    const urlKey = canonicalUrl(item.url);
    if (seenUrls.has(urlKey)) return false;
    seenUrls.add(urlKey);
    return true;
  });
};

const sourceItems = [
  ...deduplicateByUrl(substackItems),
  ...deduplicateByUrl(telegramItems),
];

export const unifiedWriting = (): UnifiedWritingItem[] =>
  [...sourceItems].sort(
    (a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id),
  );

export type MurmurTalkItem = UnifiedWritingItem & { source: "telegram"; category: "murmurtalk" };

export const isMurmurTalk = (item: UnifiedWritingItem): item is MurmurTalkItem =>
  item.category === "murmurtalk" && item.source !== "substack";
