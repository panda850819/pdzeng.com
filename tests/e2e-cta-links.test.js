import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SUBSTACK_SUBSCRIBE, meetingHref } from "../lib/site-links";
import { withoutPosts } from "./helpers-posts.js";

const OUT = join(import.meta.dir, "..", "out");

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const htmlPages = (rel = "") =>
  readdirSync(join(OUT, rel), { withFileTypes: true }).flatMap((d) => {
    const path = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) return htmlPages(path);
    return d.name.endsWith(".html") ? [path] : [];
  });

const CTA_URL = /calendly\.com|pdzeng\.substack\.com\/subscribe/g;
const BOOK_LABEL = /^(預約聊聊|book a call)/i;
const SUBSCRIBE_LABEL = /^(Newsletter|Email 訂閱|到 Substack 訂閱|Subscribe on Substack)/;

const markupOf = (html) => withoutPosts(html.replace(/<script\b[\s\S]*?<\/script>/g, ""));
const anchorsOf = (markup) =>
  [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, body]) => ({
    href: attrs.match(/\bhref="([^"]*)"/)?.[1] ?? "",
    text: body.replace(/<[^>]+>/g, "").trim(),
  }));

const pages = htmlPages().map((rel) => {
  const markup = markupOf(read(rel));
  return { rel, markup, anchors: anchorsOf(markup) };
});

describe("Calendly and subscribe links in the built HTML", () => {
  test("every Calendly or subscribe URL is the href of a plain <a>, and one of the two shared constants", () => {
    const found = new Set();
    for (const { rel, markup, anchors } of pages) {
      const hrefs = anchors.map((a) => a.href).filter((href) => href.match(CTA_URL));
      expect({ rel, urls: hrefs.length }).toEqual({ rel, urls: (markup.match(CTA_URL) ?? []).length });
      expect({ rel, other: hrefs.filter((href) => href !== meetingHref && href !== SUBSTACK_SUBSCRIBE) }).toEqual({ rel, other: [] });
      for (const href of hrefs) found.add(href);
    }
    expect(found).toEqual(new Set([meetingHref, SUBSTACK_SUBSCRIBE]));
  });

  test.each([
    ["book-a-call", BOOK_LABEL, meetingHref],
    ["subscribe", SUBSCRIBE_LABEL, SUBSTACK_SUBSCRIBE],
  ])("every %s label links to its constant", (_, label, target) => {
    const labelled = pages.flatMap(({ rel, anchors }) => anchors.filter((a) => label.test(a.text)).map((a) => ({ rel, ...a })));
    expect(labelled.length).toBeGreaterThan(0);
    expect(labelled.filter((a) => a.href !== target)).toEqual([]);
  });

  test.each(["substack/index.html", "en/substack/index.html"])("%s: the header subscribe link opens the subscribe page", (rel) => {
    expect(read(rel)).toContain(`<a href="${SUBSTACK_SUBSCRIBE}" target="_blank" rel="noreferrer" class="art-subscribe">`);
  });
});
