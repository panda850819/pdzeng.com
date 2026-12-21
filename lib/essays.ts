import fulltext from "../content/writing-fulltext.json";
import { ESSAY_PAGE_IDS, withHeadingIds, type TocItem } from "./essay-toc";
import { essayPath, essaySlug, unifiedWriting, type UnifiedWritingItem } from "./writing";

const SITE = "https://pdzeng.com";
export const SUBSTACK_SUBSCRIBE = "https://pdzeng.substack.com/subscribe";
export const SUBSTACK_FEED = "https://pdzeng.substack.com/feed";
export const BLOG_FEED = `${SITE}/rss.xml`;

const RESERVED_WRITING_SEGMENTS = new Set(["items"]);

export type Essay = {
  slug: string;
  path: string;
  url: string;
  substackUrl: string;
  title: string;
  description: string;
  publishedAt: string;
  imageUrl?: string;
  html: string;
  toc: TocItem[];
};

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };

const decodeAttribute = (value: string) =>
  value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (whole, name: string) => {
    if (ENTITY[name]) return ENTITY[name];
    if (name[0] !== "#") return whole;
    return String.fromCodePoint(name[1] === "x" ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1)));
  });

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const dataAttrs = (tag: string): Record<string, unknown> => {
  const raw = /data-attrs="([^"]*)"/.exec(tag)?.[1];
  if (!raw) return {};
  try {
    return JSON.parse(decodeAttribute(raw)) as Record<string, unknown>;
  } catch {
    return {};
  }
};

const text = (value: unknown) => (typeof value === "string" ? value : "");

const elementEnd = (html: string, start: number, tag: string) => {
  const pattern = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  pattern.lastIndex = start;
  let depth = 0;
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return match.index + match[0].length;
  }
  throw new Error(`Unclosed <${tag}> at ${start} in essay HTML`);
};

const replaceElements = (html: string, tag: string, className: string, render: (openTag: string) => string) => {
  const opening = new RegExp(`<${tag}\\b[^>]*\\bclass="(?:[^"]*\\s)?${className}(?:\\s[^"]*)?"[^>]*>`, "i");
  let out = html;
  for (let match = opening.exec(out); match; match = opening.exec(out)) {
    const end = elementEnd(out, match.index, tag);
    out = `${out.slice(0, match.index)}${render(match[0])}${out.slice(end)}`;
  }
  return out;
};

const link = (href: string, label: string, className: string) =>
  href && label ? `<p class="${className}"><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></p>` : "";

const SUBSTACK_SUBSCRIBE_LINK = /^https:\/\/pdzeng\.substack\.com\/subscribe\b/;
const TWEET = /^https:\/\/(?:x|twitter)\.com\/[^/]+\/status\/\d+/;

const outlineHeadings = (html: string) => {
  const levels = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  if (levels.length === 0) return html;
  const shift = Math.min(...levels) - 2;
  let previous = 1;
  let open = 2;
  return html.replace(/<(\/?)h([1-6])\b/gi, (_, closing: string, level: string) => {
    if (closing) return `</h${open}`;
    open = Math.min(Number(level) - shift, previous + 1);
    previous = open;
    return `<h${open}`;
  });
};

export const prepareEssayHtml = (html: string, onSitePath: (substackUrl: string) => string | undefined) => {
  const onSite = (href: string) => {
    const bare = href.replace(/[?#].*$/, "").replace(/\/$/, "");
    return onSitePath(bare) ?? href;
  };
  let out = html;
  out = replaceElements(out, "div", "subscription-widget-wrap-editor", () => "");
  out = replaceElements(out, "div", "image-link-expand", () => "");
  out = replaceElements(out, "p", "button-wrapper", (tag) => {
    const attrs = dataAttrs(tag);
    const url = text(attrs.url);
    return SUBSTACK_SUBSCRIBE_LINK.test(url) ? "" : link(url, text(attrs.text), "essay-embed");
  });
  out = replaceElements(out, "div", "twitter-embed", (tag) => {
    const attrs = dataAttrs(tag);
    const url = TWEET.exec(text(attrs.url))?.[0] ?? "";
    const who = [text(attrs.name), attrs.username ? `@${text(attrs.username)}` : ""].filter(Boolean).join(" ");
    return link(url, `${who || "X"} 的貼文`, "essay-embed");
  });
  out = replaceElements(out, "div", "digest-post-embed", (tag) => {
    const attrs = dataAttrs(tag);
    return link(onSite(text(attrs.canonical_url)), text(attrs.title), "essay-embed");
  });
  out = replaceElements(out, "span", "mention-wrap", (tag) => {
    const attrs = dataAttrs(tag);
    const name = text(attrs.name);
    const url = text(attrs.url);
    return url && name ? `<a href="${escapeHtml(url)}">${escapeHtml(name)}</a>` : escapeHtml(name);
  });
  out = out.replace(/href="(https:\/\/pdzeng\.substack\.com\/p\/[^"]+)"/g, (whole, href: string) => {
    const target = onSite(decodeAttribute(href));
    return target.startsWith("/") ? `href="${target}"` : whole;
  });
  return outlineHeadings(out).replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
};

export const buildEssays = (items: UnifiedWritingItem[], bodies: Record<string, string>): Essay[] => {
  const substack = items.filter((item) => item.source === "substack");
  const missing = substack.filter((item) => !bodies[item.sourceUrl]?.trim()).map((item) => item.sourceUrl);
  if (missing.length > 0) throw new Error(`Substack essays without full text: ${missing.join(", ")}`);
  const pathByUrl = new Map(substack.map((item) => [item.sourceUrl, essayPath(item.sourceUrl)]));
  const essays = substack.map((item) => {
    const slug = essaySlug(item.sourceUrl);
    if (RESERVED_WRITING_SEGMENTS.has(slug)) throw new Error(`Essay slug "${slug}" collides with /writing/${slug}/`);
    return {
      slug,
      path: item.url,
      url: `${SITE}${item.url}`,
      substackUrl: item.sourceUrl,
      title: item.title,
      description: item.description,
      publishedAt: item.publishedAt,
      ...(item.preview?.imageUrl ? { imageUrl: item.preview.imageUrl } : {}),
      ...withHeadingIds(prepareEssayHtml(bodies[item.sourceUrl], (url) => pathByUrl.get(url)), ESSAY_PAGE_IDS),
    };
  });
  const slugs = essays.map((essay) => essay.slug);
  const duplicate = slugs.find((slug, i) => slugs.indexOf(slug) !== i);
  if (duplicate) throw new Error(`Two essays share the slug "${duplicate}"`);
  return essays;
};

export const essays = buildEssays(unifiedWriting(), fulltext);

export const essayBySlug = (slug: string) => essays.find((essay) => essay.slug === slug);

export const neighboursOf = (slug: string) => {
  const i = essays.findIndex((essay) => essay.slug === slug);
  return { older: essays[i + 1], newer: i > 0 ? essays[i - 1] : undefined };
};
