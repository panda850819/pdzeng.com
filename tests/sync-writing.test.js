import { describe, expect, mock, test } from "bun:test";
import { mergeArchive, mergeFulltext, parseSubstackFeed, parseXbirdTweets, syncX, xFallbackWarning } from "../scripts/sync-writing";

const tweet = (overrides = {}) => ({
  id: "1900000000000000001",
  text: "Shipping the xbird writing sync",
  createdAt: "Mon Oct 26 08:00:00 +0000 2026",
  conversationId: "1900000000000000001",
  author: { username: "pdzeng", name: "Panda" },
  replyCount: 2,
  retweetCount: 3,
  likeCount: 5,
  ...overrides,
});

const envelope = (data, meta = {}) => JSON.stringify({ ok: true, data, meta: { partial: false, ...meta } });

const runner = (result) => mock(() => ({ exitCode: 0, stderr: "", ...result }));

const previous = [
  {
    id: "1",
    title: "old",
    description: "old",
    url: "https://x.com/pdzeng/status/1",
    publishedAt: "2026-01-01T00:00:00.000Z",
    replies: 0,
    reposts: 0,
    likes: 0,
  },
];

describe("parseXbirdTweets", () => {
  test("reads paginated envelopes from data.tweets", () => {
    const stdout = envelope({ tweets: [tweet()], nextCursor: null }, { nextCursor: null });
    expect(parseXbirdTweets(stdout).map((item) => item.id)).toEqual(["1900000000000000001"]);
  });

  test("reads single-page envelopes where data is the tweet array", () => {
    expect(parseXbirdTweets(envelope([tweet()])).map((item) => item.id)).toEqual(["1900000000000000001"]);
  });

  test("throws on ok:false envelopes", () => {
    const stdout = JSON.stringify({
      ok: false,
      error: { code: "AUTHENTICATION_REQUIRED", message: "Missing required credentials" },
      meta: { partial: false },
    });
    expect(() => parseXbirdTweets(stdout)).toThrow("AUTHENTICATION_REQUIRED: Missing required credentials");
  });
});

describe("syncX", () => {
  test("invokes xbird user-tweets with paging and JSON output", () => {
    const run = runner({ stdout: envelope({ tweets: [], nextCursor: null }) });

    syncX(previous, { requireX: true, run });

    expect(run).toHaveBeenCalledWith([
      "xbird",
      "user-tweets",
      "pdzeng",
      "-n",
      "100",
      "--max-pages",
      "5",
      "--json",
    ]);
  });

  test("maps xbird tweets to XItems and drops replies, reposts, and other authors", () => {
    const quoted = tweet({
      id: "1800000000000000009",
      text: "Quoted context",
      author: { username: "someone", name: "Someone" },
      media: [{ type: "photo", url: "https://pbs.twimg.com/media/quoted.jpg" }],
    });
    const tweets = [
      tweet({ quotedTweet: quoted }),
      tweet({
        id: "1900000000000000002",
        createdAt: "Sun Oct 25 08:00:00 +0000 2026",
        conversationId: "1900000000000000002",
        text: "Photo post",
        media: [{ type: "photo", url: "https://pbs.twimg.com/media/own.jpg" }],
      }),
      tweet({ id: "1900000000000000003", conversationId: "1900000000000000001", text: "a reply" }),
      tweet({ id: "1900000000000000004", conversationId: "1900000000000000004", text: "RT @x: hi" }),
      tweet({
        id: "1900000000000000005",
        conversationId: "1900000000000000005",
        author: { username: "other", name: "Other" },
      }),
      tweet({ id: "1900000000000000006", conversationId: "1900000000000000006", createdAt: undefined }),
    ];
    const run = runner({ stdout: envelope({ tweets, nextCursor: "cursor" }) });

    expect(syncX(previous, { requireX: true, run })).toEqual([
      {
        id: "1900000000000000001",
        title: "Shipping the xbird writing sync",
        description: "Shipping the xbird writing sync",
        url: "https://x.com/pdzeng/status/1900000000000000001",
        publishedAt: "2026-10-26T08:00:00.000Z",
        replies: 2,
        reposts: 3,
        likes: 5,
        preview: {
          targetUrl: "https://x.com/someone/status/1800000000000000009",
          siteName: "X · @someone",
          title: "Someone",
          description: "Quoted context",
          imageUrl: "https://pbs.twimg.com/media/quoted.jpg",
        },
      },
      {
        id: "1900000000000000002",
        title: "Photo post",
        description: "Photo post",
        url: "https://x.com/pdzeng/status/1900000000000000002",
        publishedAt: "2026-10-25T08:00:00.000Z",
        replies: 2,
        reposts: 3,
        likes: 5,
        preview: {
          targetUrl: "https://x.com/pdzeng/status/1900000000000000002",
          siteName: "X",
          title: "",
          description: "",
          imageUrl: "https://pbs.twimg.com/media/own.jpg",
        },
      },
    ]);
  });

  test("--require-x throws when xbird exits non-zero, surfacing the envelope error", () => {
    const run = runner({
      exitCode: 3,
      stdout: JSON.stringify({
        ok: false,
        error: { code: "AUTHENTICATION_REQUIRED", message: "Missing required credentials" },
        meta: { partial: false },
      }),
      stderr: "[info] Looking up @pdzeng...",
    });

    expect(() => syncX(previous, { requireX: true, run })).toThrow(
      "xbird exited 3: AUTHENTICATION_REQUIRED: Missing required credentials",
    );
  });

  test("--require-x falls back to stderr when xbird exits non-zero without JSON", () => {
    const run = runner({ exitCode: 127, stdout: "", stderr: "xbird: command not found" });

    expect(() => syncX(previous, { requireX: true, run })).toThrow("xbird exited 127: xbird: command not found");
  });

  test("--require-x throws on ok:false even when xbird exits zero", () => {
    const run = runner({
      stdout: JSON.stringify({ ok: false, error: { code: "RUNTIME_ERROR", message: "boom" }, meta: {} }),
    });

    expect(() => syncX(previous, { requireX: true, run })).toThrow("xbird failed: RUNTIME_ERROR: boom");
  });

  test("--require-x keeps an empty result so mergeArchive refuses to replace the archive", () => {
    const run = runner({ stdout: envelope({ tweets: [tweet({ conversationId: "other" })], nextCursor: null }) });
    const warn = mock();

    const fresh = syncX(previous, { requireX: true, run, warn });

    expect(fresh).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
    expect(() => mergeArchive("X", fresh, previous)).toThrow("X returned no entries; refusing to replace the archive");
  });

  test("--require-x throws when spawning xbird throws", () => {
    const run = mock(() => {
      throw new Error("Executable not found in $PATH: \"xbird\"");
    });

    expect(() => syncX(previous, { requireX: true, run })).toThrow("Executable not found");
  });
});

describe("syncX without --require-x", () => {
  const fallbackCases = [
    ["xbird exits non-zero with stderr only", () => runner({ exitCode: 1, stdout: "", stderr: "HTTP 429 Too Many Requests\nretry later" }), "xbird exited 1: HTTP 429 Too Many Requests"],
    [
      "xbird exits non-zero with an ok:false envelope",
      () =>
        runner({
          exitCode: 3,
          stdout: JSON.stringify({ ok: false, error: { code: "AUTHENTICATION_REQUIRED", message: "401 Unauthorized" } }),
          stderr: "[info] Looking up @pdzeng...",
        }),
      "xbird exited 3: AUTHENTICATION_REQUIRED: 401 Unauthorized",
    ],
    ["xbird exits non-zero with no output", () => runner({ exitCode: 5, stdout: "" }), "xbird exited 5: no output"],
    ["xbird exits zero with ok:false", () => runner({ stdout: JSON.stringify({ ok: false, error: { code: "RATE_LIMITED", message: "429" } }) }), "xbird failed: RATE_LIMITED: 429"],
    ["xbird prints malformed JSON", () => runner({ stdout: "{not json" }), "JSON Parse error"],
    ["xbird returns no tweets array", () => runner({ stdout: envelope({ nextCursor: null }) }), "xbird returned no tweets array"],
    [
      "spawning xbird throws",
      () =>
        mock(() => {
          throw new Error("Executable not found in $PATH: \"xbird\"");
        }),
      "Executable not found in $PATH",
    ],
    [
      "every xbird tweet is filtered out",
      () => runner({ stdout: envelope({ tweets: [tweet({ text: "RT @x: hi" })], nextCursor: null }) }),
      "xbird returned no posts after filtering",
    ],
  ];

  for (const [name, makeRunner, reason] of fallbackCases) {
    test(`keeps the previous snapshot and warns once when ${name}`, () => {
      const warn = mock();

      expect(syncX(previous, { requireX: false, run: makeRunner(), warn })).toBe(previous);
      expect(warn).toHaveBeenCalledTimes(1);
      const [message] = warn.mock.calls[0];
      expect(message).toStartWith("WARN: X sync failed (");
      expect(message).toContain(reason);
      expect(message).toEndWith("); keeping 1 previously synced X posts (newest 2026-01-01T00:00:00.000Z)");
    });
  }

  test("warning carries only the first stderr line, capped, and nothing from the environment", () => {
    const secret = "auth_token=deadbeefcafebabe; ct0=0123456789abcdef";
    const warn = mock();
    const run = runner({ exitCode: 1, stdout: "", stderr: `${"x".repeat(300)}\n${secret}` });

    syncX(previous, { requireX: false, run, warn });

    const [message] = warn.mock.calls[0];
    expect(message).not.toContain("auth_token");
    expect(message).not.toContain("ct0");
    expect(message).toContain(`xbird exited 1: ${"x".repeat(200)})`);
    expect(message).not.toContain("x".repeat(201));
  });

  test("warning names the newest previous post regardless of order, or none when empty", () => {
    const older = { ...previous[0], id: "0", publishedAt: "2025-06-01T00:00:00.000Z" };
    const newer = { ...previous[0], id: "2", publishedAt: "2026-03-01T00:00:00.000Z" };

    expect(xFallbackWarning("429", [older, newer, previous[0]])).toBe(
      "WARN: X sync failed (429); keeping 3 previously synced X posts (newest 2026-03-01T00:00:00.000Z)",
    );
    expect(xFallbackWarning("429", [])).toBe("WARN: X sync failed (429); keeping 0 previously synced X posts (newest none)");
  });

  test("returns fresh posts without warning when xbird succeeds", () => {
    const warn = mock();
    const run = runner({ stdout: envelope({ tweets: [tweet()], nextCursor: null }) });

    const fresh = syncX(previous, { requireX: false, run, warn });

    expect(fresh).not.toBe(previous);
    expect(fresh.map((item) => item.id)).toEqual(["1900000000000000001"]);
    expect(warn).not.toHaveBeenCalled();
    expect(mergeArchive("X", fresh, previous).map((item) => item.id)).toEqual(["1900000000000000001", "1"]);
  });

  test("an empty success with no previous archive is fresh, not a failure", () => {
    const warn = mock();
    const run = runner({ stdout: envelope({ tweets: [], nextCursor: null }) });

    expect(syncX([], { requireX: false, run, warn })).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("mergeArchive", () => {
  test("dedupes X entries by tweet id, so a changed handle in the URL never duplicates an entry", () => {
    const archived = { ...previous[0], url: "https://x.com/old-handle/status/1" };
    const fresh = { ...previous[0], url: "https://x.com/pdzeng/status/1", likes: 9 };

    const merged = mergeArchive("X", [fresh], [archived]);

    expect(merged).toEqual([fresh]);
    expect(mergeArchive("X", [fresh], merged)).toEqual([fresh]);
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

  test("keeps only posts that are in the Substack archive", () => {
    expect(mergeFulltext({ new: "<p>n</p>", stray: "<p>s</p>" }, {}, ids)).toEqual({ new: "<p>n</p>" });
  });
});
