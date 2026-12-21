import { describe, expect, test } from "bun:test";
import worker from "../workers/blog-redirect/index.js";
import legacyArticles from "../docs/redirect-map.json";
import substackOriginals from "../lib/substack-originals.json";

const blog = (path) => worker.fetch(new Request(`https://blog.pdzeng.com${path}`));
const apex = (path) => worker.fetch(new Request(`https://pdzeng.com${path}`));
const essayPage = (slug) => `https://pdzeng.com/writing/${slug}/`;
const LIVE_TARGETS = new Set(["https://pdzeng.com/substack/", ...Object.keys(substackOriginals).map(essayPage)]);

const expectRedirect = (res, location) => {
  expect(res.status).toBe(301);
  expect(res.headers.get("location")).toBe(location);
};

describe("blog.pdzeng.com redirect worker", () => {
  test("keeps the bare host pointed at the home page", () => {
    expectRedirect(blog("/"), "https://pdzeng.com/");
  });

  const legacySlugs = Object.keys(substackOriginals);
  test.each(legacySlugs.flatMap((slug) => [`/${slug}`, `/${slug}/`, `/blog/${slug}`, `/blog/${slug}/`].map((path) => [path, essayPage(slug)])))(
    "301s %s to the essay page on pdzeng.com instead of Substack or the home page",
    (path, location) => {
      expectRedirect(blog(path), location);
    },
  );

  test.each(["/marathon", "/blog/marathon", "/ai-scaffolding-thinking", "/notes/ai-scaffolding-thinking", "/never-existed", "/blog/tags/crypto", `/${encodeURIComponent("開啟天帝之眼")}`])(
    "sends old article %s to the article list, not the home page",
    (path) => {
      expectRedirect(blog(path), "https://pdzeng.com/substack/");
    },
  );

  test.each([
    ["/experience", "https://pdzeng.com/cv/"],
    ["/bookmarks", "https://pdzeng.com/"],
    ["/rss.xml", "https://pdzeng.com/rss.xml"],
    ["/llms.txt", "https://pdzeng.com/llms.txt"],
    ["/projects", "https://pdzeng.com/projects/"],
  ])("301s %s to %s", (path, location) => {
    expectRedirect(blog(path), location);
  });

  test.each([
    ["/blog/2025-year-in-review", essayPage("2025-year-in-review")],
    ["/notes/x", "https://pdzeng.com/substack/"],
    ["/experience", "https://pdzeng.com/cv/"],
  ])("applies the apex rules to zone-routed %s", (path, location) => {
    expectRedirect(apex(path), location);
  });
});

describe("docs/redirect-map.json", () => {
  test.each(Object.entries(legacyArticles))("%s points at the article list or an essay page on this site", (from, to) => {
    expect(LIVE_TARGETS.has(to)).toBe(true);
    const slug = from.split("/")[2];
    if (Object.hasOwn(substackOriginals, slug)) expect(to).toBe(essayPage(slug));
  });
});
