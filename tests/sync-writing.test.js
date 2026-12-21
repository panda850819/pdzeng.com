import { describe, expect, test } from "bun:test";
import { mergeArchive, mergeFulltext, parseSubstackFeed, parseTelegramChannel } from "../scripts/sync-writing";

describe("mergeArchive", () => {
  const post = (overrides = {}) => ({
    id: "1",
    title: "old",
    description: "old",
    url: "https://t.me/pdzeng_talk/1",
    publishedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  });

  test("dedupes entries by id, so a changed URL never duplicates an entry", () => {
    const archived = post({ url: "https://t.me/old_channel/1" });
    const fresh = post({ description: "edited" });

    const merged = mergeArchive("Telegram", [fresh], [archived]);

    expect(merged).toEqual([fresh]);
    expect(mergeArchive("Telegram", [fresh], merged)).toEqual([fresh]);
  });

  test("refuses to replace a non-empty archive with an empty fetch", () => {
    expect(() => mergeArchive("Telegram", [], [post()])).toThrow("Telegram returned no entries");
  });
});

const substackItem = (slug, body) => `<item>
  <title><![CDATA[Post ${slug}]]></title>
  <description><![CDATA[Summary of ${slug}]]></description>
  <link>https://pdzeng.substack.com/p/${slug}</link>
  <guid isPermaLink="false">https://pdzeng.substack.com/p/${slug}</guid>
  <pubDate>Mon, 14 Dec 2026 08:00:00 GMT</pubDate>
  ${body}
</item>`;

describe("parseSubstackFeed", () => {
  test("keeps content:encoded HTML verbatim, including entities inside CDATA", () => {
    const html = '<p>&#22079; hi <a href="https://x.com/?a=1&amp;b=2">link</a></p>';
    const [entry] = parseSubstackFeed(`<rss><channel>${substackItem("a", `<content:encoded><![CDATA[${html}]]></content:encoded>`)}</channel></rss>`);
    expect(entry.id).toBe("https://pdzeng.substack.com/p/a");
    expect(entry.html).toBe(html);
    expect(entry.description).toBe("Summary of a");
  });

  test("joins split CDATA sections and decodes entity-escaped content", () => {
    const split = substackItem("b", "<content:encoded><![CDATA[<p>a]]]]><![CDATA[>b</p>]]></content:encoded>");
    const escaped = substackItem("c", "<content:encoded>&lt;p&gt;x &amp;amp; y&lt;/p&gt;</content:encoded>");
    const entries = parseSubstackFeed(`<rss>${split}${escaped}</rss>`);
    expect(entries.map((entry) => entry.html)).toEqual(["<p>a]]>b</p>", "<p>x &amp; y</p>"]);
  });

  test("an item without content:encoded has empty html", () => {
    const [entry] = parseSubstackFeed(`<rss>${substackItem("d", "")}</rss>`);
    expect(entry.html).toBe("");
  });
});

describe("mergeFulltext", () => {
  const ids = ["new", "old"];

  test("stores fresh full text and keeps full text of posts the feed no longer returns", () => {
    expect(mergeFulltext({ new: "<p>new</p>" }, { old: "<p>old</p>" }, ids)).toEqual({
      new: "<p>new</p>",
      old: "<p>old</p>",
    });
  });

  test("fresh full text replaces the stored copy; an empty fresh entry does not", () => {
    expect(mergeFulltext({ new: "<p>v2</p>", old: "" }, { new: "<p>v1</p>", old: "<p>old</p>" }, ids)).toEqual({
      new: "<p>v2</p>",
      old: "<p>old</p>",
    });
  });

  test("refuses to replace stored full text when the feed returns none", () => {
    expect(() => mergeFulltext({}, { old: "<p>old</p>" }, ids)).toThrow("refusing to replace");
  });

  test("whitespace-only fresh full text keeps the stored copy", () => {
    expect(mergeFulltext({ new: "<p>v2</p>", old: " \n\t\u00a0" }, { old: "<p>old</p>" }, ids)).toEqual({
      new: "<p>v2</p>",
      old: "<p>old</p>",
    });
  });

  test("refuses to replace stored full text when every fresh entry is whitespace-only", () => {
    expect(() => mergeFulltext({ new: "  ", old: "\n" }, { old: "<p>old</p>" }, ids)).toThrow("refusing to replace");
  });

  test("keeps only posts that are in the Substack archive", () => {
    expect(mergeFulltext({ new: "<p>n</p>", old: "<p>o</p>", stray: "<p>s</p>" }, {}, ids)).toEqual({ new: "<p>n</p>", old: "<p>o</p>" });
  });

  test("fails the sync when an archived essay has no full text, fresh or stored, since it would have no on-site page", () => {
    expect(() => mergeFulltext({ new: "<p>n</p>" }, {}, ids)).toThrow("without full text");
    expect(() => mergeFulltext({ new: "<p>n</p>", old: " " }, { old: "\n" }, ids)).toThrow("old");
  });
});

const telegramMessage = (id, text, extra = "") => `<div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="pdzeng_talk/${id}">
  <div class="tgme_widget_message_text js-message_text" dir="auto">${text}</div>
  ${extra}
  <time datetime="2026-12-17T10:39:39+00:00" class="time">10:39</time>
</div></div>`;

describe("parseTelegramChannel", () => {
  test("a link without a Telegram preview becomes a source card named by its host", () => {
    const url = "https://news.pchome.com.tw/society/m00361/20261217/index-79749954658138361002.html";
    const [post] = parseTelegramChannel(telegramMessage(5417, `你好 拓荒科技 <a href="${url}">${url}</a>`));
    expect(post.url).toBe("https://t.me/pdzeng_talk/5417");
    expect(post.preview).toEqual({ targetUrl: url, siteName: "news.pchome.com.tw", title: "news.pchome.com.tw", description: "" });
  });

  test("a Telegram link preview is kept as Telegram gave it", () => {
    const preview = `<a class="tgme_widget_message_link_preview" href="https://example.com/a"><div class="link_preview_site_name">Example</div><div class="link_preview_title">Title</div><div class="link_preview_description">Desc</div></a>`;
    const [post] = parseTelegramChannel(telegramMessage(1, "看 https://example.com/a", preview));
    expect(post.preview).toEqual({ targetUrl: "https://example.com/a", siteName: "Example", title: "Title", description: "Desc" });
  });

  test("a post without a link has no preview", () => {
    const [post] = parseTelegramChannel(telegramMessage(2, "只有文字"));
    expect(post.preview).toBeUndefined();
  });
});
