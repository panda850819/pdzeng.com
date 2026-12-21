import { FEED_TITLE } from "@/lib/site-meta";
import type { UnifiedWritingItem } from "@/lib/writing";

const SITE = "https://pdzeng.com";

const INVALID_XML_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const cdata = (s: string) =>
  `<![CDATA[${s.replace(INVALID_XML_CHARS, "").replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

const absolute = (url: string) => (url.startsWith("/") ? `${SITE}${url}` : url);

const renderItem = (item: UnifiedWritingItem, fulltext: Record<string, string>) => {
  const html = item.source === "substack" ? fulltext[item.sourceUrl] : undefined;
  const link = absolute(item.url);
  return [
    "    <item>",
    `      <title>${escapeXml(item.title)}</title>`,
    `      <link>${escapeXml(link)}</link>`,
    `      <guid>${escapeXml(link)}</guid>`,
    `      <pubDate>${new Date(item.publishedAt).toUTCString()}</pubDate>`,
    `      <description>${escapeXml(item.description)}</description>`,
    ...(html ? [`      <content:encoded>${cdata(html)}</content:encoded>`] : []),
    "    </item>",
  ].join("\n");
};

export const renderRss = (items: UnifiedWritingItem[], fulltext: Record<string, string>) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${FEED_TITLE}</title>
    <link>${SITE}</link>
    <description>Blog posts and notes on DeFi operations, AI tooling, and systems.</description>
    <language>zh-TW</language>
${items.map((item) => renderItem(item, fulltext)).join("\n")}
  </channel>
</rss>`;
