import { describe, expect, test } from "bun:test";
import worker from "../workers/site/index.js";
import substackOriginals from "../lib/substack-originals.json";
import { unbuiltWritingTarget } from "../workers/redirects.js";

const envWith = (res) => ({ ASSETS: { fetch: async () => res } });
const untouchedAssets = () => ({
  ASSETS: {
    fetch: async () => {
      throw new Error("asset layer must not be reached");
    },
  },
});
const get = (path) => new Request(`https://pdzeng.com${path}`);

const expectRedirect = (res, location) => {
  expect(res.status).toBe(301);
  expect(res.headers.get("location")).toBe(location);
};

describe("site worker", () => {
  test("turns the asset layer's 307 trailing-slash redirect into a 308 with the same location", async () => {
    const res = await worker.fetch(get("/cv?a=1"), envWith(new Response(null, { status: 307, headers: { location: "/cv/?a=1" } })));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("/cv/?a=1");
  });

  test.each([200, 304, 404])("passes %i through untouched", async (status) => {
    const original = new Response(status === 304 ? null : "body", { status });
    const res = await worker.fetch(get("/cv/"), envWith(original));
    expect(res).toBe(original);
  });

  test.each(["/", "/writing/", "/writing/some-current-note/", "/substack/", "/cv/", "/blogroll/", "/notesy"])(
    "leaves %s to the asset layer",
    async (path) => {
      const original = new Response("body", { status: 200 });
      const res = await worker.fetch(get(path), envWith(original));
      expect(res).toBe(original);
    },
  );

  const legacySlugs = Object.keys(substackOriginals);
  test.each(legacySlugs.flatMap((slug) => [`/blog/${slug}`, `/blog/${slug}/`].map((path) => [path, `https://pdzeng.com/writing/${slug}/`])))(
    "301s old blog URL %s straight to the essay page on this site, not to Substack",
    async (path, location) => {
      expectRedirect(await worker.fetch(get(path), untouchedAssets()), location);
    },
  );

  test.each(legacySlugs.flatMap((slug) => [`/writing/${slug}`, `/writing/${slug}/`]))(
    "serves the essay page %s from the asset layer instead of forwarding it to Substack",
    async (path) => {
      const original = new Response("essay", { status: 200 });
      expect(await worker.fetch(get(path), envWith(original))).toBe(original);
    },
  );

  test.each([
    ["ai-harness", "https://pdzeng.com/writing/harness-2026-04/"],
    ["01", "https://pdzeng.com/writing/2026-01-monthly/"],
    ["2025", "https://pdzeng.com/writing/2025-year-in-review/"],
    ["fd5", "https://pdzeng.com/writing/busy-but-nothing-done-2026-feb-mar/"],
    ["1-1-on-1", "https://pdzeng.com/writing/management-notes-01-one-on-ones/"],
    ["ba5", "https://pdzeng.com/writing/same-afternoon/"],
    ["29999", "https://pdzeng.com/writing/almost-thirty/"],
    ["0af", "https://pdzeng.com/writing/pangpang-forever/"],
    ["6cd", "https://pdzeng.com/writing/agile-is-not-agile/"],
    ["478", "https://pdzeng.com/writing/busy-is-not-productive/"],
  ])("a missing /writing/%s, the Substack slug of an essay kept under another slug, 301s to that essay", async (slug, location) => {
    for (const path of [`/writing/${slug}`, `/writing/${slug}/`]) {
      expectRedirect(await worker.fetch(get(path), envWith(new Response("not found", { status: 404 }))), location);
    }
  });

  test.each([
    ["/blog", "https://pdzeng.com/substack/"],
    ["/blog/", "https://pdzeng.com/substack/"],
    ["/blog/marathon", "https://pdzeng.com/substack/"],
    ["/blog/x", "https://pdzeng.com/substack/"],
    ["/blog/tags/crypto/", "https://pdzeng.com/substack/"],
    [`/blog/${encodeURIComponent("開啟天帝之眼")}`, "https://pdzeng.com/substack/"],
    ["/notes", "https://pdzeng.com/substack/"],
    ["/notes/ai-scaffolding-thinking/", "https://pdzeng.com/substack/"],
    ["/experience", "https://pdzeng.com/cv/"],
    ["/experience/", "https://pdzeng.com/cv/"],
    ["/bookmarks", "https://pdzeng.com/"],
    ["/bookmarks/", "https://pdzeng.com/"],
  ])("301s legacy path %s to %s before the asset layer", async (path, location) => {
    expectRedirect(await worker.fetch(get(path), untouchedAssets()), location);
  });

  test.each([
    "/work",
    "/work/",
    "/work/tonx-ops-from-zero",
    "/work/tonx-ops-from-zero/",
    "/work/yei-ops-with-ai",
    "/work/yei-ops-with-ai/",
    "/work/some-other-case/",
    "/work/tonx-ops-from-zero/extra",
    "/WORK",
    "/Work/",
    "/WORK/Tonx-Ops-From-Zero",
  ])("301s retired /work path %s to /work-with-me/", async (path) => {
    expectRedirect(await worker.fetch(get(path), untouchedAssets()), "https://pdzeng.com/work-with-me/");
  });

  const notFound = () => envWith(new Response("not found", { status: 404 }));
  const unbuiltWriting = [
    ["marathon", "https://pdzeng.com/substack/"],
    ["speed-is-a-decision", "https://pdzeng.com/substack/"],
    ["初探區塊鏈", "https://pdzeng.com/substack/"],
    ["ai-scaffolding-thinking", "https://pdzeng.com/substack/"],
    ["never-a-post", "https://pdzeng.com/substack/"],
  ];
  test.each(
    unbuiltWriting.flatMap(([slug, location]) =>
      [`/writing/${slug}`, `/writing/${slug}/`, `/writing/${encodeURIComponent(slug)}`, `/writing/${encodeURIComponent(slug)}/`].map((path) => [path, location]),
    ),
  )("301s unbuilt article %s to %s once the asset layer answers 404", async (path, location) => {
    expectRedirect(await worker.fetch(get(path), notFound()), location);
  });

  test.each([
    ["harness-2026-04", "https://pdzeng.com/writing/harness-2026-04/"],
    ["2025-year-in-review", "https://pdzeng.com/writing/2025-year-in-review/"],
    ["busy-but-nothing-done-2026-feb-mar", "https://pdzeng.com/writing/busy-but-nothing-done-2026-feb-mar/"],
    ["2026-01-monthly", "https://pdzeng.com/writing/2026-01-monthly/"],
    ["why-an-ops-manager-needs-53-ai-skills", "https://pdzeng.com/substack/"],
  ])("an unbuilt /writing/%s takes the redirect map's /blog or /notes target", (slug, location) => {
    expect(unbuiltWritingTarget(`/writing/${slug}`)).toBe(location);
    expect(unbuiltWritingTarget(`/writing/${slug}/`)).toBe(location);
  });

  test.each(["/writing/some-current-note/", "/writing/some-current-note"])("keeps a built article %s on the asset layer", async (path) => {
    const original = new Response("body", { status: 200 });
    expect(await worker.fetch(get(path), envWith(original))).toBe(original);
  });

  test("still upgrades a built article's trailing-slash 307 to a 308", async () => {
    const res = await worker.fetch(get("/writing/some-current-note"), envWith(new Response(null, { status: 307, headers: { location: "/writing/some-current-note/" } })));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("/writing/some-current-note/");
  });

  test.each(["/nope/", "/nope", "/writing", "/writing/", "/writing/a/b", "/writingx/marathon", "/substack/marathon"])("passes a 404 for %s through", async (path) => {
    const original = new Response("not found", { status: 404 });
    expect(await worker.fetch(get(path), envWith(original))).toBe(original);
  });

  test("leaves /workshop-like paths alone", async () => {
    const original = new Response("body", { status: 200 });
    expect(await worker.fetch(get("/workshop/"), envWith(original))).toBe(original);
  });

  test("leaves the /work-with-me/ page alone", async () => {
    const original = new Response("body", { status: 200 });
    expect(await worker.fetch(get("/work-with-me/"), envWith(original))).toBe(original);
  });
});

describe("site worker: English pages", () => {
  const html = (status = 200) =>
    new Response('<!DOCTYPE html><html lang="zh-Hant"><body>hi</body></html>', { status, headers: { "content-type": "text/html; charset=utf-8" } });

  test.each(["/en/", "/en/about/", "/en/cv/"])("serves %s with <html lang=\"en\">", async (path) => {
    const res = await worker.fetch(get(path), envWith(html()));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('<html lang="en">');
  });

  test.each(["/", "/about/", "/enroll/"])("leaves %s in zh-Hant", async (path) => {
    const original = html();
    expect(await worker.fetch(get(path), envWith(original))).toBe(original);
  });

  test("leaves a 404 under /en/ alone and non-HTML files untouched", async () => {
    const missing = html(404);
    expect(await worker.fetch(get("/en/nope/"), envWith(missing))).toBe(missing);
    const json = new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
    expect(await worker.fetch(get("/en/data.json"), envWith(json))).toBe(json);
  });

  test.each(["/cv/en", "/cv/en/"])("301s the old English CV %s to /en/cv/", async (path) => {
    expectRedirect(await worker.fetch(get(path), untouchedAssets()), "https://pdzeng.com/en/cv/");
  });
});
