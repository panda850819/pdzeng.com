/**
 * Refresh public writing sources into content/writing-sources.json.
 *
 * Substack and Telegram need no credentials and run in CI. X uses the local
 * read-only `xbird` session when available; CI preserves the last X snapshot.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dir, "..", "content", "writing-sources.json");
const FULLTEXT_OUT = join(import.meta.dir, "..", "content", "writing-fulltext.json");
const SUBSTACK_FEED = "https://pdzeng.substack.com/feed";
const TELEGRAM_CHANNEL = "pdzeng_talk";
const X_HANDLE = "pdzeng";
const REQUIRE_X = Bun.argv.includes("--require-x");

type Preview = {
  targetUrl: string;
  siteName: string;
  title: string;
  description: string;
  imageUrl?: string;
};

type SourceItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  preview?: Preview;
};

type XItem = SourceItem & {
  replies: number;
  reposts: number;
  likes: number;
};

export type Fulltext = Record<string, string>;

type SubstackEntry = SourceItem & { html: string };

type Snapshot = {
  updatedAt: string;
  substack: SourceItem[];
  telegram: SourceItem[];
  x: XItem[];
};

const decodeHtml = (input: string) =>
  input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, value: string) => String.fromCodePoint(Number(value)))
    .replace(/&#x([\da-f]+);/gi, (_, value: string) => String.fromCodePoint(Number.parseInt(value, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const extractTag = (input: string, tag: string) => {
  const match = input.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeHtml(match[1]) : "";
};

const XML_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decodeXmlText = (input: string) =>
  input.replace(/&(#x[\da-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, name: string) => {
    if (name[0] !== "#") return XML_ENTITIES[name];
    return String.fromCodePoint(name[1] === "x" ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1)));
  });

export const extractRawTag = (input: string, tag: string) => {
  const match = input.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!match) return "";
  return match[1]
    .split(/(<!\[CDATA\[[\s\S]*?\]\]>)/)
    .map((part) => (part.startsWith("<![CDATA[") ? part.slice(9, -3) : decodeXmlText(part)))
    .join("");
};

const extractAttribute = (input: string, tag: string, attribute: string) => {
  const match = input.match(new RegExp(`<${tag}\\b[^>]*\\b${attribute}="([^"]+)"`, "i"));
  return match ? decodeHtml(match[1]) : "";
};

const extractClassText = (input: string, className: string) => {
  const match = input.match(
    new RegExp(`<[^>]+class="[^"]*\\b${className}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/[^>]+>`, "i"),
  );
  return match ? decodeHtml(match[1]) : "";
};

const normalizePreviewImage = (value: string) => {
  if (!value) return undefined;
  try {
    const parsed = new URL(value.startsWith("//") ? `https:${value}` : value);
    const allowed =
      parsed.protocol === "https:" &&
      (parsed.hostname === "substackcdn.com" ||
        parsed.hostname === "pbs.twimg.com" ||
        parsed.hostname.endsWith(".telesco.pe"));
    return allowed ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
};

const extractPreviewImage = (input: string) =>
  [...input.matchAll(/background-image:url\(['"]?([^'")]+)['"]?\)/gi)]
    .map((match) => normalizePreviewImage(match[1]))
    .find(Boolean);

// Truncate by code point, not UTF-16 unit, so emoji are never split into a lone surrogate.
export const summarize = (text: string, length = 180) => {
  const chars = Array.from(text);
  return chars.length <= length ? text : `${chars.slice(0, length).join("").trimEnd()}…`;
};

const validateSourceUrl = (value: string, hostname: string) => {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.hostname !== hostname) {
    throw new Error(`Unexpected source URL: ${value}`);
  }
  return value;
};

export const mergeArchive = <T extends SourceItem>(source: string, fresh: T[], previous: T[]) => {
  if (fresh.length === 0 && previous.length > 0) {
    throw new Error(`${source} returned no entries; refusing to replace the archive`);
  }
  const merged = new Map(previous.map((item) => [item.id, item]));
  for (const item of fresh) merged.set(item.id, item);
  return [...merged.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
};

export const mergeFulltext = (fresh: Fulltext, previous: Fulltext, archiveIds: string[]): Fulltext => {
  if (Object.keys(fresh).length === 0 && Object.keys(previous).length > 0) {
    throw new Error("Substack returned no full text; refusing to replace the full-text archive");
  }
  const merged: Fulltext = {};
  for (const id of archiveIds) {
    const html = fresh[id] || previous[id];
    if (html) merged[id] = html;
  }
  return merged;
};

const fetchText = async (url: string) => {
  const response = await fetch(url, { headers: { "User-Agent": "pdzeng.com writing sync" } });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.text();
};

export const parseSubstackFeed = (xml: string): SubstackEntry[] =>
  [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .map(([, item]) => {
      const title = extractTag(item, "title");
      const rawUrl = extractTag(item, "link");
      const url = rawUrl ? validateSourceUrl(rawUrl, "pdzeng.substack.com") : "";
      const publishedAt = new Date(extractTag(item, "pubDate")).toISOString();
      const html = extractRawTag(item, "content:encoded");
      const body = extractTag(item, "description") || decodeHtml(html);
      const description = summarize(body);
      const imageUrl = normalizePreviewImage(extractAttribute(item, "enclosure", "url"));
      return {
        id: extractTag(item, "guid") || url,
        html,
        title,
        description,
        url,
        publishedAt,
        preview: {
          targetUrl: url,
          siteName: "Substack",
          title,
          description,
          ...(imageUrl ? { imageUrl } : {}),
        },
      };
    })
    .filter((item) => item.title && item.url && item.publishedAt)
    .slice(0, 50);

const syncSubstack = async () => {
  const entries = parseSubstackFeed(await fetchText(SUBSTACK_FEED));
  const items: SourceItem[] = entries.map(({ html, ...item }) => item);
  const fulltext: Fulltext = Object.fromEntries(entries.filter((entry) => entry.html).map((entry) => [entry.id, entry.html]));
  return { items, fulltext };
};

const syncTelegram = async (): Promise<SourceItem[]> => {
  const html = await fetchText(`https://t.me/s/${TELEGRAM_CHANNEL}`);
  return html
    .split('<div class="tgme_widget_message_wrap')
    .slice(1)
    .flatMap((chunk) => {
      const id = chunk.match(new RegExp(`data-post="${TELEGRAM_CHANNEL}/(\\d+)"`))?.[1];
      const date = chunk.match(/<time datetime="([^"]+)"/)?.[1];
      const textMatches = [
        ...chunk.matchAll(/<div class="tgme_widget_message_text js-message_text"[^>]*>([\s\S]*?)<\/div>/g),
      ];
      const text = decodeHtml(textMatches.at(-1)?.[1] ?? "");
      if (!id || !date || !text) return [];
      const url = `https://t.me/${TELEGRAM_CHANNEL}/${id}`;
      const linkPreview = chunk.match(
        /<a class="tgme_widget_message_link_preview" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i,
      );
      const previewBody = linkPreview?.[2] ?? "";
      const previewTarget = linkPreview?.[1] ? decodeHtml(linkPreview[1]) : url;
      const imageUrl = extractPreviewImage(previewBody || chunk);
      const previewTitle = extractClassText(previewBody, "link_preview_title");
      const previewDescription = extractClassText(previewBody, "link_preview_description");
      const previewSite = extractClassText(previewBody, "link_preview_site_name");
      const preview = linkPreview || imageUrl
        ? {
            targetUrl: previewTarget,
            siteName: previewSite || "Telegram",
            title: previewTitle || summarize(text, 96),
            description: previewDescription,
            ...(imageUrl ? { imageUrl } : {}),
          }
        : undefined;
      return [
        {
          id,
          title: summarize(text, 96),
          description: summarize(text),
          url,
          publishedAt: new Date(date).toISOString(),
          ...(preview ? { preview } : {}),
        },
      ];
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
};

const readPrevious = (): Snapshot | undefined => {
  if (!existsSync(OUT)) return undefined;
  return JSON.parse(readFileSync(OUT, "utf8")) as Snapshot;
};

const readPreviousFulltext = (): Fulltext =>
  existsSync(FULLTEXT_OUT) ? (JSON.parse(readFileSync(FULLTEXT_OUT, "utf8")) as Fulltext) : {};

type XbirdMedia = {
  type: string;
  url: string;
  previewUrl?: string;
};

type XbirdTweet = {
  id: string;
  text: string;
  createdAt?: string;
  conversationId?: string;
  author: {
    username: string;
    name: string;
  };
  media?: XbirdMedia[];
  quotedTweet?: XbirdTweet;
  replyCount?: number;
  retweetCount?: number;
  likeCount?: number;
};

type XbirdEnvelope =
  | { ok: true; data: XbirdTweet[] | { tweets: XbirdTweet[] } }
  | { ok: false; error?: { code?: string; message?: string } };

export type XbirdResult = { exitCode: number; stdout: string; stderr: string };
export type XbirdRunner = (command: string[]) => XbirdResult;

const runXbird: XbirdRunner = (command) => {
  const result = Bun.spawnSync(command, { stdout: "pipe", stderr: "pipe" });
  return { exitCode: result.exitCode, stdout: result.stdout.toString(), stderr: result.stderr.toString() };
};

const xbirdError = (envelope: XbirdEnvelope) =>
  envelope.ok ? "" : [envelope.error?.code, envelope.error?.message].filter(Boolean).join(": ");

// xbird wraps --json output in { ok, data, meta }. Paginated runs (--max-pages)
// put tweets under data.tweets; single-page runs return data as the array.
export const parseXbirdTweets = (stdout: string): XbirdTweet[] => {
  const envelope = JSON.parse(stdout) as XbirdEnvelope;
  if (!envelope.ok) throw new Error(`xbird failed: ${xbirdError(envelope) || "unknown error"}`);
  const tweets = Array.isArray(envelope.data) ? envelope.data : envelope.data?.tweets;
  if (!Array.isArray(tweets)) throw new Error("xbird returned no tweets array");
  return tweets;
};

const describeXbirdFailure = (result: XbirdResult) => {
  try {
    const message = xbirdError(JSON.parse(result.stdout) as XbirdEnvelope);
    if (message) return message;
  } catch {}
  return result.stderr.trim();
};

const firstLine = (text: string) => text.trim().split("\n", 1)[0].trim().slice(0, 200);

const newestPublishedAt = (items: XItem[]) =>
  items.reduce<string | undefined>((newest, item) => (!newest || item.publishedAt > newest ? item.publishedAt : newest), undefined);

export const xFallbackWarning = (reason: string, previous: XItem[]) =>
  `WARN: X sync failed (${reason}); keeping ${previous.length} previously synced X posts (newest ${newestPublishedAt(previous) ?? "none"})`;

export const syncX = (
  previous: XItem[],
  {
    requireX = REQUIRE_X,
    run = runXbird,
    warn = console.warn,
  }: { requireX?: boolean; run?: XbirdRunner; warn?: (message: string) => void } = {},
): XItem[] => {
  const keepPrevious = (reason: string) => {
    warn(xFallbackWarning(reason, previous));
    return previous;
  };
  try {
    const result = run(["xbird", "user-tweets", X_HANDLE, "-n", "100", "--max-pages", "5", "--json"]);
    if (result.exitCode !== 0) {
      if (requireX) {
        throw new Error(`xbird exited ${result.exitCode}: ${describeXbirdFailure(result)}`);
      }
      return keepPrevious(`xbird exited ${result.exitCode}: ${firstLine(describeXbirdFailure(result)) || "no output"}`);
    }

    const fresh = parseXbirdTweets(result.stdout)
      .filter(
        (tweet): tweet is XbirdTweet & { createdAt: string } =>
          tweet.author.username.toLowerCase() === X_HANDLE.toLowerCase() &&
          tweet.id === tweet.conversationId &&
          Boolean(tweet.createdAt) &&
          Boolean(tweet.text.trim()) &&
          !tweet.text.trimStart().startsWith("RT @"),
      )
      .map((tweet) => {
        const url = `https://x.com/${X_HANDLE}/status/${tweet.id}`;
        const ownImage = tweet.media
          ?.filter((item) => item.type === "photo")
          .map((item) => normalizePreviewImage(item.previewUrl || item.url))
          .find(Boolean);
        const quote = tweet.quotedTweet;
        const quoteImage = quote?.media
          ?.filter((item) => item.type === "photo")
          .map((item) => normalizePreviewImage(item.previewUrl || item.url))
          .find(Boolean);
        const preview = ownImage || quote
          ? {
              targetUrl: quote ? `https://x.com/${quote.author.username}/status/${quote.id}` : url,
              siteName: quote ? `X · @${quote.author.username}` : "X",
              title: quote?.author.name ?? "",
              description: quote ? summarize(quote.text) : "",
              ...(ownImage || quoteImage ? { imageUrl: ownImage || quoteImage } : {}),
            }
          : undefined;
        return {
          id: tweet.id,
          title: summarize(tweet.text, 96),
          description: tweet.text.trim(),
          url,
          publishedAt: new Date(tweet.createdAt).toISOString(),
          replies: tweet.replyCount ?? 0,
          reposts: tweet.retweetCount ?? 0,
          likes: tweet.likeCount ?? 0,
          ...(preview ? { preview } : {}),
        };
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    if (fresh.length === 0 && previous.length > 0 && !requireX) {
      return keepPrevious("xbird returned no posts after filtering");
    }
    return fresh;
  } catch (error) {
    if (requireX) throw error;
    return keepPrevious(firstLine(error instanceof Error ? error.message : String(error)) || "unknown error");
  }
};

if (import.meta.main) {
  const previous = readPrevious();
  const [freshSubstack, freshTelegram] = await Promise.all([syncSubstack(), syncTelegram()]);
  const previousX = previous?.x ?? [];
  const freshX = syncX(previousX);
  const substack = mergeArchive("Substack", freshSubstack.items, previous?.substack ?? []);
  const fulltext = mergeFulltext(
    freshSubstack.fulltext,
    readPreviousFulltext(),
    substack.map((item) => item.id),
  );
  const telegram = mergeArchive("Telegram", freshTelegram, previous?.telegram ?? []);
  const x = mergeArchive("X", freshX, previousX);
  const dates = [...substack, ...telegram, ...x].map((item) => item.publishedAt).sort();
  const snapshot: Snapshot = {
    updatedAt: dates.at(-1) ?? previous?.updatedAt ?? new Date(0).toISOString(),
    substack,
    telegram,
    x,
  };

  writeFileSync(FULLTEXT_OUT, `${JSON.stringify(fulltext, null, 2)}\n`);
  writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`);
  const xStatus = freshX === previousX ? "preserved" : "refreshed";
  console.log(
    `synced ${substack.length} Substack posts (${Object.keys(fulltext).length} with full text), ${telegram.length} Telegram posts, ${x.length} X posts (${xStatus})`,
  );
}
