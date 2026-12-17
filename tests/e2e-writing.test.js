import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import substackOriginals from "../lib/substack-originals.json";
import worker from "../workers/site/index.js";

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

const MOVED = {
  "harness-2026-04": "https://pdzeng.substack.com/p/ai-harness",
  "busy-but-nothing-done-2026-feb-mar": "https://pdzeng.substack.com/p/fd5",
  "2026-01-monthly": "https://pdzeng.substack.com/p/01",
  "2025-year-in-review": "https://pdzeng.substack.com/p/2025",
};

describe("local copies of Substack essays", () => {
  for (const [slug, url] of Object.entries(MOVED)) {
    test(`/writing/${slug}/ has no built page; the site Worker 301s it to ${url}`, async () => {
      expect(sources.substack.map((post) => post.url)).toContain(url);
      expect(existsSync(join(ROOT, "content/writing", `${slug}.md`))).toBe(true);
      expect(existsSync(join(OUT, "writing", slug))).toBe(false);

      for (const path of [`/writing/${slug}`, `/writing/${slug}/`]) {
        const res = await worker.fetch(new Request(`https://pdzeng.com${path}`), unreachableAssets);
        expect(res.status).toBe(301);
        expect(res.headers.get("location")).toBe(url);
      }
    });
  }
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

describe("feeds follow Substack", () => {
  test("rss.xml lists the Substack essays and no local copies", () => {
    const xml = read("rss.xml");
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]);
    expect(links.toSorted()).toEqual(sources.substack.map((post) => post.url).toSorted());
    expect(xml).not.toContain("pdzeng.com/writing/");
  });

  test("rss.xml carries a non-empty content:encoded for every Substack essay", () => {
    const xml = read("rss.xml");
    const bodies = [...xml.matchAll(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/g)].map((m) => m[1]);
    expect(xml).toContain('xmlns:content="http://purl.org/rss/1.0/modules/content/"');
    expect(bodies.length).toBe(sources.substack.length);
    expect(bodies.every((body) => body.length > 0)).toBe(true);
  });

  test("sitemap.xml drops the forwarded pages", () => {
    const xml = read("sitemap.xml");
    expect(xml).toContain("<loc>https://pdzeng.com/writing/</loc>");
    for (const slug of Object.keys(MOVED)) expect(xml).not.toContain(`/writing/${slug}/`);
  });
});
