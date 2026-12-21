export type TocItem = { id: string; text: string; level: 2 | 3 };

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decodeEntities = (value: string) =>
  value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, name: string) => {
    const named = ENTITY[name.toLowerCase()];
    if (named) return named;
    if (name[0] !== "#") return whole;
    return String.fromCodePoint(name[1] === "x" || name[1] === "X" ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1)));
  });

export const headingText = (innerHtml: string) =>
  decodeEntities(innerHtml.replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

export const headingSlug = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]+/gu, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");

const FALLBACK_SLUG = "section";

export const ESSAY_PAGE_IDS = ["main-content", "mnav", "ga4-config", "sig-foot", "essay-subscribe-title"];

export const withHeadingIds = (html: string, reserved: Iterable<string> = []) => {
  const taken = new Set([...reserved, ...[...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])]);
  const toc: TocItem[] = [];
  const out = html.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (whole, level: string, attrs: string, inner: string) => {
    const text = headingText(inner);
    if (!text) return whole;
    const own = /\sid="([^"]+)"/.exec(attrs)?.[1];
    if (own) {
      toc.push({ id: own, text, level: Number(level) as 2 | 3 });
      return whole;
    }
    const base = headingSlug(text) || FALLBACK_SLUG;
    let id = base;
    for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
    taken.add(id);
    toc.push({ id, text, level: Number(level) as 2 | 3 });
    return `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
  });
  return { html: out, toc };
};
