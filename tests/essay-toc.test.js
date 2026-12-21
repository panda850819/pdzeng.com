import { describe, expect, test } from "bun:test";
import fulltext from "../content/writing-fulltext.json";
import sources from "../content/writing-sources.json";
import { ESSAY_PAGE_IDS, headingSlug, headingText, withHeadingIds } from "../lib/essay-toc";
import { buildEssays, essays, prepareEssayHtml } from "../lib/essays";
import { unifiedWriting } from "../lib/writing";

const headingsIn = (html, levels) => [...html.matchAll(new RegExp(`<h([${levels}])\\b`, "g"))].length;

describe("heading ids", () => {
  test("an id is the heading's text: Hanzi and Latin kept, Latin lowercased, punctuation dropped, spaces become hyphens", () => {
    expect(headingSlug("那麼什麼是 1 on 1？")).toBe("那麼什麼是-1-on-1");
    expect(headingSlug("敏捷（Agile）開發")).toBe("敏捷agile開發");
    expect(headingSlug("第二個租屋處（行天宮） — 2022 - 2023")).toBe("第二個租屋處行天宮-2022-2023");
    expect(headingSlug("區塊鏈 / Crypto")).toBe("區塊鏈-crypto");
    expect(headingSlug("Ｓｃｒｕｍ　總架構")).toBe("scrum-總架構");
  });

  test("heading text drops tags and decodes entities", () => {
    expect(headingText("<strong>&#24478; Typeless &amp; Murmur</strong>")).toBe("從 Typeless & Murmur");
  });

  test("h2 and h3 get ids, h4 does not, and the body's text is unchanged", () => {
    const html = '<h2>開始</h2><p>a</p><h3><strong>細節</strong></h3><h4>更細</h4><h2>結尾</h2>';
    const { html: out, toc } = withHeadingIds(html);
    expect(toc).toEqual([
      { id: "開始", text: "開始", level: 2 },
      { id: "細節", text: "細節", level: 3 },
      { id: "結尾", text: "結尾", level: 2 },
    ]);
    expect(out).toBe('<h2 id="開始">開始</h2><p>a</p><h3 id="細節"><strong>細節</strong></h3><h4>更細</h4><h2 id="結尾">結尾</h2>');
    expect(out.replace(/ id="[^"]*"/g, "")).toBe(html);
  });

  test("repeated headings, headings without letters and ids the page already uses get a free id", () => {
    const html = '<p id="x">p</p><h2>重複</h2><h2>重複</h2><h3>？！</h3><h3>？！</h3><h2>X</h2><h2>main content</h2>';
    const { toc } = withHeadingIds(html, ["main-content"]);
    expect(toc.map((item) => item.id)).toEqual(["重複", "重複-2", "section", "section-2", "x-2", "main-content-2"]);
  });

  test("a heading that already has an id keeps it and is listed under it", () => {
    const { html, toc } = withHeadingIds('<h2 id="kept">A</h2><h2>A</h2>');
    expect(html).toBe('<h2 id="kept">A</h2><h2 id="a">A</h2>');
    expect(toc.map((item) => item.id)).toEqual(["kept", "a"]);
  });
});

describe("essay outlines", () => {
  test.each(essays.map((essay) => [essay.slug, essay]))("%s lists every h2 and h3 of its body, each id unique on the page", (_, essay) => {
    expect(essay.toc).toHaveLength(headingsIn(essay.html, "23"));
    const ids = essay.toc.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(ESSAY_PAGE_IDS).not.toContain(id);
      expect(essay.html.split(`id="${id}"`)).toHaveLength(2);
    }
  });

  test("nine essays have an outline and same-afternoon, which has no headings, has none", () => {
    expect(essays.filter((essay) => essay.toc.length > 0)).toHaveLength(9);
    expect(essays.find((essay) => essay.slug === "same-afternoon").toc).toEqual([]);
  });

  test("building twice from the same full text gives the same ids", () => {
    const again = buildEssays(unifiedWriting(), structuredClone(fulltext));
    expect(again.map((essay) => essay.toc)).toEqual(essays.map((essay) => essay.toc));
  });

  test("ids leave the essay text as it was", () => {
    for (const post of sources.substack) {
      const essay = essays.find((e) => e.substackUrl === post.url);
      const prepared = prepareEssayHtml(fulltext[post.url], (url) => essays.find((e) => e.substackUrl === url)?.path);
      expect(essay.html.replace(/(<h[23]) id="[^"]*"/g, "$1")).toBe(prepared);
    }
  });
});
