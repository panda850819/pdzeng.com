import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { GET } from "../app/rss.xml/route";
import fulltext from "../content/writing-fulltext.json";
import sources from "../content/writing-sources.json";
import { cdata, renderRss } from "../lib/rss";

const ROOT = join(import.meta.dir, "..");

const PARSE = `
import json, sys, xml.etree.ElementTree as ET
root = ET.fromstring(sys.stdin.buffer.read())
ns = "{http://purl.org/rss/1.0/modules/content/}encoded"
print(json.dumps([
    {"guid": item.findtext("guid"), "description": item.findtext("description"), "content": item.findtext(ns)}
    for item in root.iter("item")
]))
`;

const parseRss = (xml) => {
  const result = Bun.spawnSync(["python3", "-I", "-c", PARSE], { stdin: new TextEncoder().encode(xml) });
  if (result.exitCode !== 0) throw new Error(`XML parse failed: ${result.stderr.toString().trim()}`);
  return JSON.parse(result.stdout.toString());
};

const item = (slug, overrides = {}) => ({
  id: `substack:https://pdzeng.substack.com/p/${slug}`,
  title: `Post ${slug} <&>`,
  description: `Summary ${slug} & more`,
  url: `https://pdzeng.substack.com/p/${slug}`,
  publishedAt: "2026-12-14T08:00:00.000Z",
  locale: "zh-TW",
  source: "substack",
  category: "writing",
  external: true,
  ...overrides,
});

describe("cdata", () => {
  test("splits ]]> so the section cannot close early", () => {
    expect(cdata("a]]>b")).toBe("<![CDATA[a]]]]><![CDATA[>b]]>");
  });

  test("drops characters XML 1.0 forbids", () => {
    expect(cdata("a\u0000b\u000Bc\td\n")).toBe("<![CDATA[abc\td\n]]>");
  });
});

describe("renderRss", () => {
  test("is well-formed XML; full text round-trips through content:encoded, including ]]>", () => {
    const html = '<p>end ]]> of <b>CDATA</b> &amp; &#22079;</p>';
    const xml = renderRss([item("a"), item("b")], { "https://pdzeng.substack.com/p/a": html });
    expect(xml).toContain('xmlns:content="http://purl.org/rss/1.0/modules/content/"');
    expect(parseRss(xml)).toEqual([
      { guid: "https://pdzeng.substack.com/p/a", description: "Summary a & more", content: html },
      { guid: "https://pdzeng.substack.com/p/b", description: "Summary b & more", content: null },
    ]);
  });

  test("never looks up full text for non-Substack items", () => {
    const xml = renderRss([item("t", { id: "telegram:https://pdzeng.substack.com/p/t", source: "telegram" })], {
      "https://pdzeng.substack.com/p/t": "<p>leak</p>",
    });
    expect(xml).not.toContain("content:encoded>");
  });
});

describe("/rss.xml route with the committed snapshot", () => {
  test("every Substack essay carries its stored full text after its summary", async () => {
    const parsed = parseRss(await GET().text());
    expect(parsed.map((entry) => entry.guid).toSorted()).toEqual(sources.substack.map((post) => post.url).toSorted());
    for (const post of sources.substack) {
      const entry = parsed.find((candidate) => candidate.guid === post.url);
      expect(entry.description).toBe(post.description);
      expect(entry.content).toBe(fulltext[post.id]);
      expect(entry.content.length).toBeGreaterThan(0);
    }
  });
});

describe("full-text snapshot stays out of page data", () => {
  const sourceFiles = (dir) =>
    readdirSync(join(ROOT, dir)).flatMap((name) => {
      const path = join(ROOT, dir, name);
      if (statSync(path).isDirectory()) return sourceFiles(relative(ROOT, path));
      return /\.(ts|tsx|js|jsx|mjs)$/.test(name) ? [relative(ROOT, path)] : [];
    });

  test("only the RSS route imports content/writing-fulltext.json", () => {
    const importers = ["app", "components", "lib"]
      .flatMap(sourceFiles)
      .filter((file) => readFileSync(join(ROOT, file), "utf8").includes("writing-fulltext"));
    expect(importers).toEqual(["app/rss.xml/route.ts"]);
  });

  test("writing-sources.json holds summaries, not full text", () => {
    for (const post of sources.substack) {
      expect(Array.from(post.description).length).toBeLessThanOrEqual(181);
      expect(Object.keys(post)).not.toContain("html");
    }
  });
});
