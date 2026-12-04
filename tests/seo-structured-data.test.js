import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { PERSON_ID, blogPostingJsonLd, personJsonLd } from "../lib/json-ld";
import { substackArticles } from "../lib/substack-articles";
import substackOriginals from "../lib/substack-originals.json";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out");
const SITE = "https://pdzeng.com";

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const jsonLdOf = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const ofType = (html, type) => jsonLdOf(html).filter((node) => node["@type"] === type);

const subdirs = (rel) =>
  readdirSync(join(OUT, rel), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(OUT, rel, d.name, "index.html")))
    .map((d) => d.name);

describe("Person JSON-LD on home and /about/", () => {
  test.each(["index.html", "about/index.html"])("%s", (rel) => {
    const people = ofType(read(rel), "Person");
    expect(people).toHaveLength(1);
    const [person] = people;
    expect(person["@context"]).toBe("https://schema.org");
    expect(person["@id"]).toBe(`${SITE}/#person`);
    expect(person.name).toBe("Panda Zeng");
    expect(person.alternateName).toEqual(["Panda Tseng", "WEI-CHIEH TSENG"]);
    expect(typeof person.jobTitle).toBe("string");
    expect(person.sameAs.length).toBeGreaterThan(0);
    for (const url of person.sameAs) expect(url).toMatch(/^https:\/\//);
    expect(person.sameAs).toEqual(
      expect.arrayContaining([
        "https://www.linkedin.com/in/pdzeng/",
        "https://x.com/pandazeng1",
        "https://pdzeng.substack.com/",
        "https://github.com/panda850819",
        "https://t.me/pdzeng",
      ]),
    );
  });

  test("the person id is the same constant the helper exports", () => {
    expect(PERSON_ID).toBe(`${SITE}/#person`);
    expect(personJsonLd["@id"]).toBe(PERSON_ID);
  });
});

describe("BlogPosting author points at the Person @id", () => {
  test("helper output", () => {
    const node = blogPostingJsonLd({
      title: "t",
      description: "d",
      permalink: "/writing/x/",
      publishedAt: "2026-01-01T00:00:00.000Z",
      locale: "zh-TW",
    });
    expect(node["@type"]).toBe("BlogPosting");
    expect(node.url).toBe(`${SITE}/writing/x/`);
    expect(node.author["@id"]).toBe(PERSON_ID);
  });

  test("every built /writing/<slug>/ page with a BlogPosting uses that @id", () => {
    for (const slug of subdirs("writing")) {
      for (const post of ofType(read(`writing/${slug}/index.html`), "BlogPosting")) {
        expect(post.author["@id"]).toBe(PERSON_ID);
        expect(post.headline.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("Article JSON-LD on /work/ case pages", () => {
  const slugs = () => subdirs("work");

  test("there are case pages to check", () => {
    expect(slugs().length).toBeGreaterThan(0);
  });

  test("each case page has one Article with headline, description, url and author @id", () => {
    for (const slug of slugs()) {
      const articles = ofType(read(`work/${slug}/index.html`), "Article");
      expect(articles).toHaveLength(1);
      const [a] = articles;
      expect(a.headline.length).toBeGreaterThan(0);
      expect(a.description.length).toBeGreaterThan(0);
      expect(a.url).toBe(`${SITE}/work/${slug}/`);
      expect(a.author["@id"]).toBe(PERSON_ID);
    }
  });
});

describe("llms.txt reflects the current site", () => {
  const llms = () => read("llms.txt");

  test("is served from the build", () => {
    expect(llms()).toBe(readFileSync(join(ROOT, "public", "llms.txt"), "utf8"));
  });

  test("has the required sections", () => {
    for (const heading of [
      "# Panda Zeng",
      "## Person",
      "## Long-form essays",
      "## Case studies",
      "## Key pages",
      "## Citation",
    ]) {
      expect(llms()).toContain(heading);
    }
  });

  test("names, pronoun, Substack origin and WalkinCat status", () => {
    const text = llms();
    for (const s of ["Panda Zeng", "Panda Tseng", "WEI-CHIEH TSENG", "he/him", "pdzeng.substack.com", "paused"]) {
      expect(text).toContain(s);
    }
    expect(text).toMatch(/Long-form essays are published on Substack \(pdzeng\.substack\.com\)/);
  });

  test("lists every Substack essay and key URL", () => {
    const text = llms();
    const urls = [
      ...substackArticles.map((a) => a.url),
      ...Object.values(substackOriginals),
      `${SITE}/now/`,
      `${SITE}/work/`,
      ...subdirs("work").map((slug) => `${SITE}/work/${slug}/`),
      `${SITE}/projects/`,
      `${SITE}/substack/`,
      `${SITE}/rss.xml`,
    ];
    for (const url of urls) expect(text).toContain(url);
  });

  test("drops the outdated themes", () => {
    const text = llms().toLowerCase();
    for (const stale of [
      "quantitative trading",
      "token creation",
      "arbitrage",
      "passive income",
      "wallet setup",
      "smart contracts",
      "defi strategies",
      "astro",
    ]) {
      expect(text).not.toContain(stale);
    }
  });
});

describe("expired sponsored posts stay unpublished", () => {
  const dir = join(ROOT, "content", "writing");
  const posts = readdirSync(dir)
    .filter((n) => n.endsWith(".md"))
    .map((n) => ({ file: n, ...matter(readFileSync(join(dir, n), "utf8")) }));
  const sponsored = posts.filter(
    ({ data, content }) =>
      (data.tags ?? []).some((t) => String(t).toLowerCase().includes("matrixport")) ||
      /bitgin/i.test(`${data.title ?? ""}\n${content}`),
  );

  test("the guard has posts to watch", () => {
    expect(sponsored.length).toBeGreaterThan(0);
  });

  test.each(sponsored.map((p) => [p.file, p.data.draft]))("%s keeps draft: true", (file, draft) => {
    if (draft !== true) {
      throw new Error(
        `${file} 是過期工商文（matrixport／BitGin），改成上線前必須先加過期橫幅＋noindex，並同步更新這個測試。`,
      );
    }
  });
});
