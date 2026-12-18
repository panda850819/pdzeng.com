import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GridCard } from "@/components/writing-list";
import { writingHeadline } from "@/lib/writing-display";
import { postImageFor, sourceCardFor, sourceCardFromText } from "@/lib/link-preview";
import { unifiedWriting } from "@/lib/writing";

const telegramItem = (overrides = {}) => ({
  id: "telegram:test",
  title: "https://example.com/",
  description: "",
  url: "https://t.me/example/1",
  publishedAt: "2026-07-17T00:00:00.000Z",
  locale: "zh-TW",
  source: "telegram",
  category: "murmurtalk",
  external: true,
  ...overrides,
});

test("uses Telegram note text instead of a leading URL", () => {
  const item = telegramItem({ title: "https://example.com/ 這是可讀的摘要" });
  expect(writingHeadline(item)).toBe("這是可讀的摘要");
});

test("uses preview title when a Telegram item only contains a URL", () => {
  const item = telegramItem({
    preview: {
      targetUrl: "https://example.com/",
      siteName: "Example",
      title: "A readable preview title",
      description: "Preview description",
    },
  });
  expect(writingHeadline(item)).toBe("A readable preview title");
});

test("renders one Telegram grid heading without a preview", () => {
  const html = renderToStaticMarkup(<GridCard item={telegramItem({ title: "一則 Telegram 筆記" })} />);
  expect(html.match(/<h2/g)).toHaveLength(1);
  expect(html.match(/一則 Telegram 筆記/g)).toHaveLength(1);
});

const anchors = (html) => [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
const nestedAnchor = (html) => /<a\b(?:(?!<\/a>)[\s\S])*<a\b/.test(html);

test("a URL-only post with a link preview gets the card as its only visible text and a labelled post link", () => {
  const item = telegramItem({
    preview: {
      targetUrl: "https://example.com/",
      siteName: "Example",
      title: "A readable preview title",
      description: "Preview description",
    },
  });
  const html = renderToStaticMarkup(<GridCard item={item} />);
  expect(html.match(/<h2/g)).toBeNull();
  expect(html.match(/A readable preview title/g)).toHaveLength(1);
  expect(html).toContain("在 Telegram 看原貼文");
  expect(anchors(html)).toEqual(["https://t.me/example/1", "https://example.com/"]);
  expect(nestedAnchor(html)).toBe(false);
});

test("a post whose link has no Telegram preview shows a source card that links to the page, beside the post link", () => {
  const text = "你好 拓荒科技 https://news.pchome.com.tw/society/m00361/20261217/index-79749954658138361002.html";
  const item = telegramItem({ title: text, url: "https://t.me/pdzeng_talk/5417", preview: sourceCardFromText(text) });
  const html = renderToStaticMarkup(<GridCard item={item} />);
  expect(anchors(html)).toEqual([
    "https://t.me/pdzeng_talk/5417",
    "https://news.pchome.com.tw/society/m00361/20261217/index-79749954658138361002.html",
  ]);
  expect(nestedAnchor(html)).toBe(false);
  expect(html.match(/<h2[\s\S]*?<\/h2>/)[0]).toContain("你好 拓荒科技");
  expect(html.match(/news\.pchome\.com\.tw<\/span>/g)).toHaveLength(1);
  expect(html.match(/rel="noreferrer"/g)).toHaveLength(2);
  expect(html.match(/target="_blank"/g)).toHaveLength(2);
});

test("an image-only Telegram preview stays one link to the post", () => {
  const item = telegramItem({
    title: "一張圖",
    preview: { targetUrl: "https://t.me/example/1", siteName: "Telegram", title: "一張圖", description: "", imageUrl: "https://cdn5.telesco.pe/file/a.jpg" },
  });
  const html = renderToStaticMarkup(<GridCard item={item} />);
  expect(anchors(html)).toEqual(["https://t.me/example/1"]);
});

test("English pages label the post link in English", () => {
  const item = telegramItem({ preview: sourceCardFromText("https://example.com/a") });
  const html = renderToStaticMarkup(<GridCard item={item} locale="en" />);
  expect(html).toContain("Open the original Telegram post");
  expect(html).toContain("(opens in new tab)");
});

describe("sourceCardFromText", () => {
  test("uses the first whole link, named by its host without www", () => {
    expect(sourceCardFromText("看 https://www.example.com/a?b=1，還有 https://other.org/")).toEqual({
      targetUrl: "https://www.example.com/a?b=1",
      siteName: "example.com",
      title: "example.com",
      description: "",
    });
  });

  test("skips a link cut short by the summary ellipsis", () => {
    expect(sourceCardFromText("https://cut.example/abc… 然後 https://whole.example/x")?.targetUrl).toBe("https://whole.example/x");
    expect(sourceCardFromText("只有 https://cut.example/abc…")).toBeUndefined();
  });

  test("returns nothing for text without a link", () => {
    expect(sourceCardFromText("沒有連結")).toBeUndefined();
  });
});

describe("sourceCardFor", () => {
  const imageOnly = { targetUrl: "https://t.me/example/1", siteName: "Telegram", title: "", description: "", imageUrl: "https://cdn.example/a.jpg" };

  test("is the preview when it leads somewhere other than the post", () => {
    expect(sourceCardFor({ url: "https://t.me/example/2", title: "看 https://other.example/", description: "", preview: imageOnly })).toBe(imageOnly);
  });

  test("an image-only post with no link in its text has no card", () => {
    expect(sourceCardFor({ url: "https://t.me/example/1", title: "只有圖", description: "", preview: imageOnly })).toBeUndefined();
  });

  test("an image-only post with a link in its text gets a card for that link, and its image stays with the post", () => {
    const item = { url: "https://t.me/example/1", title: "https://git-wrapped.com/", description: "", preview: imageOnly };
    expect(sourceCardFor(item)).toEqual({ targetUrl: "https://git-wrapped.com/", siteName: "git-wrapped.com", title: "git-wrapped.com", description: "" });
    expect(postImageFor(item)).toBe(imageOnly);
  });

  test("a preview that leads elsewhere is not the post's own image", () => {
    expect(postImageFor({ url: "https://t.me/example/2", title: "", description: "", preview: imageOnly })).toBeUndefined();
  });
});

test("the grid card of an image-only post with a link shows the image under the post link and a separate card for the link", () => {
  const html = renderToStaticMarkup(
    <GridCard
      item={telegramItem({
        title: "https://ai.sat.cool/assessment/x/result/#s2 給有想嚕的朋友去做",
        preview: { targetUrl: "https://t.me/example/1", siteName: "Telegram", title: "", description: "", imageUrl: "https://cdn.example/a.jpg" },
      })}
    />,
  );
  const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual(["https://t.me/example/1", "https://ai.sat.cool/assessment/x/result/#s2"]);
  expect(html).toContain('src="https://cdn.example/a.jpg"');
  expect(html.indexOf('src="https://cdn.example/a.jpg"')).toBeLessThan(html.indexOf("source-card"));
  expect(html.slice(html.indexOf("source-card"))).not.toContain("<img");
});

test("every archived Telegram post with a link in its text and no Telegram preview gets a source card", () => {
  const withLink = unifiedWriting().filter((item) => item.source === "telegram" && sourceCardFromText(item.title));
  const bare = withLink.filter((item) => !item.preview);
  expect(withLink.length).toBeGreaterThan(0);
  expect(bare).toEqual([]);
});

test("shows a post published after 16:00 UTC on the next Taipei day", async () => {
  const { taipeiDate } = await import("@/lib/writing");
  expect(taipeiDate("2026-12-06T16:30:00.000Z")).toBe("2026-12-07");
  expect(taipeiDate("2026-12-06T15:59:00.000Z")).toBe("2026-12-06");
});
