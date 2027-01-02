import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import substackOriginals from "../lib/substack-originals.json";
import worker from "../workers/site/index.js";
import { essayPath } from "../lib/writing";
import { withoutPosts } from "./helpers-posts.js";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out");
const sources = JSON.parse(readFileSync(join(ROOT, "content/writing-sources.json"), "utf8"));

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const unreachableAssets = {
  ASSETS: {
    fetch: async () => {
      throw new Error("asset layer must not be reached");
    },
  },
};

const SITE = "https://pdzeng.com";
const LEGACY_SLUG_ESSAYS = {
  "harness-2026-04": "https://pdzeng.substack.com/p/ai-harness",
  "busy-but-nothing-done-2026-feb-mar": "https://pdzeng.substack.com/p/fd5",
  "2026-01-monthly": "https://pdzeng.substack.com/p/01",
  "2025-year-in-review": "https://pdzeng.substack.com/p/2025",
};
const READABLE_SLUG_ESSAYS = {
  "management-notes-01-one-on-ones": "https://pdzeng.substack.com/p/1-1-on-1",
  "same-afternoon": "https://pdzeng.substack.com/p/ba5",
  "almost-thirty": "https://pdzeng.substack.com/p/29999",
  "pangpang-forever": "https://pdzeng.substack.com/p/0af",
  "agile-is-not-agile": "https://pdzeng.substack.com/p/6cd",
  "busy-is-not-productive": "https://pdzeng.substack.com/p/478",
};

const essays = [...sources.substack]
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .map((post) => ({ ...post, path: essayPath(post.url) }));

const decode = (value) =>
  value
    .replace(/&#x([\da-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const hrefsIn = (html) => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => decode(m[1]));
const jsonLdOf = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const footOf = (html) => html.slice(html.indexOf('class="essay-foot"'), html.indexOf("</article>"));

describe("Substack essays have their own page on this site", () => {
  test.each(essays.map((post) => [post.path, post]))("%s is built with its full text", (path, post) => {
    const html = read(`${path.slice(1)}index.html`);
    expect(html).toContain(`<link rel="canonical" href="${SITE}${path}"/>`);
    expect(html).toContain('<link rel="alternate" type="application/rss+xml" href="https://pdzeng.com/rss.xml" title="Panda Zeng — Writing"/>');
    expect(decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1])).toBe(post.title);

    const posting = jsonLdOf(html).filter((node) => node["@type"] === "BlogPosting");
    expect(posting).toHaveLength(1);
    expect(posting[0]).toMatchObject({
      url: `${SITE}${path}`,
      mainEntityOfPage: `${SITE}${path}`,
      headline: post.title,
      datePublished: post.publishedAt,
      sameAs: post.url,
      isBasedOn: post.url,
      author: { "@id": `${SITE}/#person` },
    });

    const foot = footOf(html);
    expect(foot).toContain("首發於 Substack");
    expect(hrefsIn(foot)).toEqual(
      expect.arrayContaining([post.url, "https://pdzeng.substack.com/subscribe", "https://pdzeng.substack.com/feed", "https://pdzeng.com/rss.xml"]),
    );
  });

  test("上一篇 links the older essay and 下一篇 the newer one", () => {
    essays.forEach((post, i) => {
      const pager = read(`${post.path.slice(1)}index.html`).match(/<nav[^>]*aria-label="上一篇／下一篇"[^>]*>([\s\S]*?)<\/nav>/)[1];
      const older = essays[i + 1];
      const newer = essays[i - 1];
      expect(hrefsIn(pager)).toEqual([older?.path, newer?.path].filter(Boolean));
      if (older) expect(pager).toContain('rel="prev"');
      if (newer) expect(pager).toContain('rel="next"');
    });
  });

  test("an essay with headings carries its outline twice (fold and rail), each link pointing at a heading on the page", () => {
    for (const post of essays) {
      const html = read(`${post.path.slice(1)}index.html`);
      const tocs = [...html.matchAll(/<nav[^>]*aria-label="目錄"[^>]*>([\s\S]*?)<\/nav>/g)].map((m) => hrefsIn(m[1]));
      const body = html.slice(html.indexOf('class="article essay-body"'), html.indexOf('class="essay-foot"'));
      const headingIds = [...body.matchAll(/<h[23] id="([^"]+)"/g)].map((m) => `#${decode(m[1])}`);
      if (headingIds.length === 0) {
        expect(tocs).toEqual([]);
        expect(html).not.toContain("has-toc");
        continue;
      }
      expect(tocs).toEqual([headingIds, headingIds]);
    }
  });

  test("the essay list and the home page link to the pages on this site, not to Substack", () => {
    for (const rel of ["substack/index.html", "en/substack/index.html"]) {
      const listed = hrefsIn(read(rel)).filter((href) => /^\/writing\/[^/]+\/$/.test(href));
      expect(listed).toEqual(essays.map((post) => post.path));
    }
    const home = hrefsIn(withoutPosts(read("index.html")));
    for (const post of essays.slice(0, 3)) expect(home).toContain(post.path);
    expect(home.filter((href) => href.startsWith("https://pdzeng.substack.com/p/"))).toEqual([]);
  });

  test.each(Object.entries(LEGACY_SLUG_ESSAYS))("the essay with an old pdzeng.com slug keeps it: /writing/%s/", async (slug, url) => {
    expect(essayPath(url)).toBe(`/writing/${slug}/`);
    expect(existsSync(join(OUT, "writing", slug, "index.html"))).toBe(true);
    const page = new Response("essay", { status: 200 });
    for (const path of [`/writing/${slug}`, `/writing/${slug}/`]) {
      expect(await worker.fetch(new Request(`${SITE}${path}`), { ASSETS: { fetch: async () => page } })).toBe(page);
    }
    const old = await worker.fetch(new Request(`${SITE}/blog/${slug}`), unreachableAssets);
    expect(old.status).toBe(301);
    expect(old.headers.get("location")).toBe(`${SITE}/writing/${slug}/`);
  });

  test.each(Object.entries(READABLE_SLUG_ESSAYS))("the essay with a Substack code slug is read at /writing/%s/", async (slug, url) => {
    const code = url.split("/p/")[1];
    expect(essayPath(url)).toBe(`/writing/${slug}/`);
    expect(existsSync(join(OUT, "writing", slug, "index.html"))).toBe(true);
    expect(existsSync(join(OUT, "writing", code))).toBe(false);
    const notBuilt = { ASSETS: { fetch: async () => new Response("not found", { status: 404 }) } };
    for (const path of [`/writing/${code}`, `/writing/${code}/`]) {
      const res = await worker.fetch(new Request(`${SITE}${path}`), notBuilt);
      expect(res.status).toBe(301);
      expect(res.headers.get("location")).toBe(`${SITE}/writing/${slug}/`);
    }
  });
});

describe("every page advertises the blog feed", () => {
  const htmlPages = (rel = "") =>
    readdirSync(join(OUT, rel), { withFileTypes: true }).flatMap((d) => {
      const path = rel ? `${rel}/${d.name}` : d.name;
      if (d.isDirectory()) return path === "_next" ? [] : htmlPages(path);
      return d.name.endsWith(".html") && !/(^|\/)(404|_not-found)(\/|\.)/.test(path) ? [path] : [];
    });

  test("one RSS alternate link in each page's <head>", () => {
    const pages = htmlPages();
    expect(pages.length).toBeGreaterThan(essays.length);
    const missing = pages.filter(
      (rel) => read(rel).split('<link rel="alternate" type="application/rss+xml" href="https://pdzeng.com/rss.xml" title="Panda Zeng — Writing"/>').length !== 2,
    );
    expect(missing).toEqual([]);
  });
});

describe("legacy posts have no on-site article page", () => {
  test("every content/writing post is a draft or a Substack original", () => {
    const onSite = readdirSync(join(ROOT, "content/writing"))
      .filter((file) => file.endsWith(".md"))
      .map((file) => [file.slice(0, -3), matter(readFileSync(join(ROOT, "content/writing", file), "utf8")).data])
      .filter(([slug, data]) => data.draft !== true && !Object.hasOwn(substackOriginals, slug))
      .map(([slug]) => slug);
    expect(onSite).toEqual([]);
  });
});

describe("feeds point at the pages on this site", () => {
  test("rss.xml links every Substack essay to its page on this site", () => {
    const xml = read("rss.xml");
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]);
    const guids = [...xml.matchAll(/<item>[\s\S]*?<guid>([^<]+)<\/guid>/g)].map((m) => m[1]);
    expect(links).toEqual(essays.map((post) => `${SITE}${post.path}`));
    expect(guids).toEqual(links);
    expect(xml).not.toMatch(/<(link|guid)>https:\/\/pdzeng\.substack\.com/);
    for (const url of Object.values(READABLE_SLUG_ESSAYS)) expect(xml).not.toContain(`${SITE}/writing/${url.split("/p/")[1]}/`);
  });

  test("rss.xml carries a non-empty content:encoded for every Substack essay", () => {
    const xml = read("rss.xml");
    const bodies = [...xml.matchAll(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/g)].map((m) => m[1]);
    expect(xml).toContain('xmlns:content="http://purl.org/rss/1.0/modules/content/"');
    expect(bodies.length).toBe(sources.substack.length);
    expect(bodies.every((body) => body.length > 0)).toBe(true);
  });

  test("sitemap.xml lists every essay page", () => {
    const xml = read("sitemap.xml");
    expect(xml).toContain("<loc>https://pdzeng.com/writing/</loc>");
    for (const post of essays) expect(xml).toContain(`<loc>${SITE}${post.path}</loc>`);
    for (const url of Object.values(READABLE_SLUG_ESSAYS)) expect(xml).not.toContain(`${SITE}/writing/${url.split("/p/")[1]}/`);
  });
});
