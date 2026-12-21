import { describe, expect, test } from "bun:test";
import fulltext from "../content/writing-fulltext.json";
import sources from "../content/writing-sources.json";
import essaySlugs from "../lib/essay-slugs.json";
import substackOriginals from "../lib/substack-originals.json";
import { buildEssays, essays, neighboursOf, prepareEssayHtml } from "../lib/essays";
import { essayPath, essaySlug } from "../lib/writing";

const item = (slug, overrides = {}) => ({
  id: `substack:https://pdzeng.substack.com/p/${slug}`,
  title: `Post ${slug}`,
  description: `Summary ${slug}`,
  url: essayPath(`https://pdzeng.substack.com/p/${slug}`),
  sourceUrl: `https://pdzeng.substack.com/p/${slug}`,
  publishedAt: "2026-12-14T08:00:00.000Z",
  locale: "zh-TW",
  source: "substack",
  category: "writing",
  external: false,
  ...overrides,
});

describe("essay slugs", () => {
  test("an essay with an old pdzeng.com slug keeps it; one in essay-slugs.json uses its readable slug; the rest use the Substack slug", () => {
    for (const [slug, url] of Object.entries(substackOriginals)) expect(essaySlug(url)).toBe(slug);
    for (const [slug, url] of Object.entries(essaySlugs)) expect(essaySlug(url)).toBe(slug);
    expect(essaySlug("https://pdzeng.substack.com/p/1-1-on-1")).toBe("management-notes-01-one-on-ones");
    expect(essayPath("https://pdzeng.substack.com/p/ba5")).toBe("/writing/same-afternoon/");
    expect(essaySlug("https://pdzeng.substack.com/p/some-new-post")).toBe("some-new-post");
  });

  test("readable slugs are lowercase ASCII, name a Substack post, and take no old slug or Substack slug", () => {
    const substackSlugs = new Set(sources.substack.map((post) => post.url.split("/p/")[1]));
    for (const [slug, url] of Object.entries(essaySlugs)) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(url).toMatch(/^https:\/\/pdzeng\.substack\.com\/p\/[^/?#]+$/);
      expect(Object.hasOwn(substackOriginals, slug)).toBe(false);
      expect(substackSlugs.has(slug)).toBe(false);
    }
    expect(new Set(Object.values(essaySlugs)).size).toBe(Object.keys(essaySlugs).length);
    expect(Object.values(essaySlugs).some((url) => Object.values(substackOriginals).includes(url))).toBe(false);
  });

  test("refuses a URL that is not a pdzeng.substack.com post", () => {
    expect(() => essaySlug("https://example.com/p/x")).toThrow("Not a pdzeng.substack.com post URL");
  });
});

describe("buildEssays", () => {
  test("fails the build when a Substack essay has no full text", () => {
    expect(() => buildEssays([item("a"), item("b")], { "https://pdzeng.substack.com/p/a": "<p>a</p>" })).toThrow(
      "Substack essays without full text: https://pdzeng.substack.com/p/b",
    );
    expect(() => buildEssays([item("a")], { "https://pdzeng.substack.com/p/a": "  \n" })).toThrow("without full text");
  });

  test("ignores Telegram posts, which have no essay page", () => {
    const telegram = item("t", { id: "telegram:1", source: "telegram", category: "murmurtalk", url: "https://t.me/pdzeng_talk/1" });
    expect(buildEssays([item("a"), telegram], { "https://pdzeng.substack.com/p/a": "<p>a</p>" }).map((e) => e.slug)).toEqual(["a"]);
  });

  test("refuses a slug that collides with the /writing/items/ feed pages", () => {
    expect(() => buildEssays([item("items")], { "https://pdzeng.substack.com/p/items": "<p>x</p>" })).toThrow("collides");
  });

  test("builds the site page URL and keeps the Substack original", () => {
    const [essay] = buildEssays([item("a")], { "https://pdzeng.substack.com/p/a": "<p>a</p>" });
    expect(essay).toMatchObject({
      slug: "a",
      path: "/writing/a/",
      url: "https://pdzeng.com/writing/a/",
      substackUrl: "https://pdzeng.substack.com/p/a",
      html: "<p>a</p>",
    });
  });
});

describe("prepareEssayHtml", () => {
  const none = () => undefined;

  test("drops Substack's subscribe widget, subscribe buttons and image toolbars", () => {
    const html = [
      "<p>before</p>",
      '<div class="subscription-widget-wrap-editor" data-attrs="{}"><div class="subscription-widget"><form><input type="email"><div class="fake"><div></div></div></form></div></div>',
      '<p class="button-wrapper" data-attrs="{&quot;url&quot;:&quot;https://pdzeng.substack.com/subscribe?&quot;,&quot;text&quot;:&quot;Subscribe now&quot;}"><a class="button primary" href="https://pdzeng.substack.com/subscribe?"><span>Subscribe now</span></a></p>',
      '<figure><img src="https://substackcdn.com/x.jpg"><div class="image-link-expand"><div><button><svg></svg></button></div></div></figure>',
      "<p>after</p>",
    ].join("");
    expect(prepareEssayHtml(html, none)).toBe(
      '<p>before</p><figure><img loading="lazy" decoding="async" src="https://substackcdn.com/x.jpg"></figure><p>after</p>',
    );
  });

  test("keeps a non-subscribe button as a plain link", () => {
    const html =
      '<p class="button-wrapper" data-attrs="{&quot;url&quot;:&quot;https://pdzeng.substack.com/p/478/comments&quot;,&quot;text&quot;:&quot;Leave a comment&quot;}"><a href="https://pdzeng.substack.com/p/478/comments"><span>Leave a comment</span></a></p>';
    expect(prepareEssayHtml(html, none)).toBe(
      '<p class="essay-embed"><a href="https://pdzeng.substack.com/p/478/comments">Leave a comment</a></p>',
    );
  });

  test("turns tweet, post and mention embeds, which Substack fills in with script, into links", () => {
    const html = [
      '<div class="twitter-embed" data-attrs="{&quot;url&quot;:&quot;https://x.com/someone/status/123)&quot;,&quot;name&quot;:&quot;Some One&quot;,&quot;username&quot;:&quot;someone&quot;}"></div>',
      '<div class="digest-post-embed" data-attrs="{&quot;title&quot;:&quot;29.999&quot;,&quot;canonical_url&quot;:&quot;https://pdzeng.substack.com/p/29999&quot;}"></div>',
      '<span class="mention-wrap" data-attrs="{&quot;name&quot;:&quot;WalkinCat&quot;,&quot;url&quot;:&quot;https://open.substack.com/pub/walkincat&quot;}"></span>',
    ].join("");
    const onSite = (url) => (url === "https://pdzeng.substack.com/p/29999" ? "/writing/almost-thirty/" : undefined);
    expect(prepareEssayHtml(html, onSite)).toBe(
      [
        '<p class="essay-embed"><a href="https://x.com/someone/status/123">Some One @someone 的貼文</a></p>',
        '<p class="essay-embed"><a href="/writing/almost-thirty/">29.999</a></p>',
        '<a href="https://open.substack.com/pub/walkincat">WalkinCat</a>',
      ].join(""),
    );
  });

  test("points links to other essays at their page on this site, and leaves other Substack links alone", () => {
    const onSite = (url) => (url === "https://pdzeng.substack.com/p/ba5" ? "/writing/same-afternoon/" : undefined);
    expect(
      prepareEssayHtml('<a href="https://pdzeng.substack.com/p/ba5?utm_source=x">a</a><a href="https://pdzeng.substack.com/p/478/comments">b</a>', onSite),
    ).toBe('<a href="/writing/same-afternoon/">a</a><a href="https://pdzeng.substack.com/p/478/comments">b</a>');
  });

  test("renumbers headings under the page's h1 so the outline never skips a level", () => {
    expect(prepareEssayHtml("<h3>a</h3><h2>b</h2><h4 id=x>c</h4><h2>d</h2>", none)).toBe("<h2>a</h2><h2>b</h2><h3 id=x>c</h3><h2>d</h2>");
    expect(prepareEssayHtml("<h3>a</h3><h4>b</h4>", none)).toBe("<h2>a</h2><h3>b</h3>");
  });

  test("throws on an embed it cannot close, instead of eating the rest of the essay", () => {
    expect(() => prepareEssayHtml('<div class="image-link-expand"><div></div>', none)).toThrow("Unclosed <div>");
  });
});

describe("essays from the committed snapshot", () => {
  test("every Substack essay has a page, newest first, with its full text", () => {
    expect(essays.map((essay) => essay.substackUrl)).toEqual(
      sources.substack.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt)).map((post) => post.url),
    );
    for (const essay of essays) {
      expect(fulltext[essay.substackUrl].length).toBeGreaterThan(0);
      expect(essay.html.length).toBeGreaterThan(0);
      expect(essay.html).not.toContain("subscription-widget");
    }
  });

  test("上一篇 is the older essay and 下一篇 the newer one; the ends have only one", () => {
    const first = essays[0];
    const last = essays.at(-1);
    expect(neighboursOf(first.slug)).toEqual({ older: essays[1], newer: undefined });
    expect(neighboursOf(last.slug)).toEqual({ older: undefined, newer: essays.at(-2) });
    expect(neighboursOf(essays[1].slug)).toEqual({ older: essays[2], newer: essays[0] });
  });
});
