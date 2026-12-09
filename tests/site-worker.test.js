import { describe, expect, test } from "bun:test";
import worker from "../workers/site/index.js";
import substackOriginals from "../lib/substack-originals.json";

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

  const movedSlugs = Object.entries(substackOriginals);
  test.each(movedSlugs.flatMap(([slug, url]) => ["/blog", "/writing"].flatMap((base) => [`${base}/${slug}`, `${base}/${slug}/`]).map((path) => [path, url])))(
    "301s %s straight to its Substack original",
    async (path, url) => {
      expectRedirect(await worker.fetch(get(path), untouchedAssets()), url);
    },
  );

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

  test.each(["/work", "/work/", "/work/tonx-ops-from-zero/", "/work/yei-ops-with-ai"])(
    "302s paused path %s to /about/",
    async (path) => {
      const res = await worker.fetch(get(path), untouchedAssets());
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("https://pdzeng.com/about/");
    },
  );

  test("leaves /workshop-like paths alone", async () => {
    const original = new Response("body", { status: 200 });
    expect(await worker.fetch(get("/workshop/"), envWith(original))).toBe(original);
  });
});
