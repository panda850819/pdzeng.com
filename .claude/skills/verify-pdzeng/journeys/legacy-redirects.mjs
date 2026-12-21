import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect, URL } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const map = JSON.parse(readFileSync(join(REPO, "docs/redirect-map.json"), "utf8"));
const originals = JSON.parse(readFileSync(join(REPO, "lib/substack-originals.json"), "utf8"));
const readable = JSON.parse(readFileSync(join(REPO, "lib/essay-slugs.json"), "utf8"));
const drafts = readdirSync(join(REPO, "content/writing"))
  .filter((name) => /^draft:\s*true\s*$/m.test(readFileSync(join(REPO, "content/writing", name), "utf8")))
  .map((name) => readFileSync(join(REPO, "content/writing", name), "utf8").match(/^slug:\s*"?([^"\n]+)"?\s*$/m)[1]);
const essayPage = (slug) => `https://pdzeng.com/writing/${slug}/`;
const unbuiltTarget = (slug) => map[`/blog/${slug}`] ?? map[`/notes/${slug}`] ?? "https://pdzeng.com/substack/";
const { page, step, capture, done, errors } = await open("legacy-redirects");

const head = async (path) => {
  const res = await fetch(URL + encodeURI(path), { redirect: "manual" });
  return { status: res.status, location: res.headers.get("location") ?? "" };
};
const redirects = async (path, status, location) => {
  const got = await head(path);
  expect(got.status === status && got.location === location, `${path}: ${got.status} ${got.location}`);
  return { path, ...got };
};

try {
  await step("retired /experience", () => redirects("/experience", 301, "https://pdzeng.com/cv/"));
  await step("retired /bookmarks", () => redirects("/bookmarks", 301, "https://pdzeng.com/"));
  await step("old English CV /cv/en/ moved to /en/cv/", () => redirects("/cv/en/", 301, "https://pdzeng.com/en/cv/"));
  await step("old English CV /cv/en (no slash)", () => redirects("/cv/en", 301, "https://pdzeng.com/en/cv/"));
  for (const path of ["/blog", "/blog/anything-not-in-map", "/notes/x"]) {
    await step(`legacy section ${path}`, () => redirects(path, 301, "https://pdzeng.com/substack/"));
  }
  for (const [slug, original] of Object.entries(originals)) {
    for (const path of [`/blog/${slug}`, `/blog/${slug}/`]) {
      await step(`old blog URL ${path} -> essay page on this site`, () => redirects(path, 301, essayPage(slug)));
    }
    await step(`essay page /writing/${slug}/ is served, not forwarded`, async () => {
      const got = await head(`/writing/${slug}/`);
      expect(got.status === 200 && got.location === "", `/writing/${slug}/: ${got.status} ${got.location}`);
      return { path: `/writing/${slug}/`, ...got };
    });
    const substackSlug = original.split("/p/")[1];
    await step(`Substack slug /writing/${substackSlug}/ -> essay page`, () => redirects(`/writing/${substackSlug}/`, 301, essayPage(slug)));
  }
  for (const [slug, original] of Object.entries(readable)) {
    const code = original.split("/p/")[1];
    await step(`readable slug: /writing/${slug}/ is served; /writing/${code} and /writing/${code}/ -> it`, async () => {
      const got = await head(`/writing/${slug}/`);
      expect(got.status === 200 && got.location === "", `/writing/${slug}/: ${got.status} ${got.location}`);
      for (const path of [`/writing/${code}`, `/writing/${code}/`]) await redirects(path, 301, essayPage(slug));
      return { page: `/writing/${slug}/`, status: got.status, from: [`/writing/${code}`, `/writing/${code}/`], location: essayPage(slug) };
    });
  }
  await step(`every redirect-map key (${Object.keys(map).length})`, async () => {
    const bad = [];
    for (const [from, to] of Object.entries(map)) {
      const got = await head(from);
      if (got.status !== 301 || got.location !== to) bad.push(`${from} -> ${got.status} ${got.location}`);
    }
    expect(bad.length === 0, `mismatches: ${bad.slice(0, 5).join("; ")}`);
    return { checked: Object.keys(map).length };
  });
  for (const [path, location] of [
    ["/writing/marathon", "https://pdzeng.com/substack/"],
    ["/writing/speed-is-a-decision/", "https://pdzeng.com/substack/"],
    ["/writing/初探區塊鏈", "https://pdzeng.com/substack/"],
    ["/writing/never-a-post/", "https://pdzeng.com/substack/"],
  ]) {
    await step(`unbuilt writing ${path}`, () => redirects(path, 301, location));
  }
  await step(`every draft slug at /writing/<slug> and /writing/<slug>/ (${drafts.length})`, async () => {
    const bad = [];
    for (const slug of drafts) {
      for (const path of [`/writing/${slug}`, `/writing/${slug}/`]) {
        const got = await head(path);
        if (got.status !== 301 || got.location !== unbuiltTarget(slug)) bad.push(`${path} -> ${got.status} ${got.location}`);
      }
    }
    expect(drafts.length > 0 && bad.length === 0, `mismatches: ${bad.slice(0, 5).join("; ")}`);
    return { checked: drafts.length * 2 };
  });
  await step("/writing/ stays 200 and /writing/<a>/<b> stays 404", async () => {
    const index = await head("/writing/");
    const deep = await head("/writing/marathon/extra/");
    expect(index.status === 200 && deep.status === 404 && deep.location === "", `/writing/: ${index.status}; deep: ${deep.status} ${deep.location}`);
    return { index: index.status, deep: deep.status };
  });
  for (const [path, location] of [
    ["/work", "https://pdzeng.com/work-with-me/"],
    ["/work/", "https://pdzeng.com/work-with-me/"],
    ["/work/tonx-ops-from-zero", "https://pdzeng.com/work-with-me/"],
    ["/work/tonx-ops-from-zero/", "https://pdzeng.com/work-with-me/"],
    ["/work/yei-ops-with-ai", "https://pdzeng.com/work-with-me/"],
    ["/work/yei-ops-with-ai/", "https://pdzeng.com/work-with-me/"],
    ["/work/unknown-case/", "https://pdzeng.com/work-with-me/"],
    ["/WORK", "https://pdzeng.com/work-with-me/"],
    ["/Work/Tonx-Ops-From-Zero/", "https://pdzeng.com/work-with-me/"],
  ]) {
    await step(`retired /work ${path}`, () => redirects(path, 301, location));
  }
  await step("trailing slash /about -> 308 /about/", () => redirects("/about", 308, "/about/"));
  await step("unknown path renders the site 404", async () => {
    const res = await page.goto("/nope/");
    expect(res.status() === 404, `status ${res.status()}`);
    await page.getByRole("heading", { level: 1, name: /^這一頁不在這裡/ }).waitFor();
    const home = page.getByRole("link", { name: "回首頁", exact: true });
    const essays = page.getByRole("link", { name: "到文章找找", exact: true });
    expect((await home.getAttribute("class")) === "cta" && (await home.getAttribute("href")) === "/", "回首頁 is not the .cta to /");
    expect((await essays.getAttribute("href")) === "/substack/", "到文章找找 does not go to /substack/");
    expect(!(await page.locator("main").textContent()).includes("blog.pdzeng.com"), "old blog wording still on the 404");
    const expected = errors.filter((e) => e.includes("status of 404"));
    errors.splice(0, errors.length, ...errors.filter((e) => !e.includes("status of 404")));
    return { status: res.status(), documented404ConsoleLines: expected.length };
  });
  await capture("404");
} finally {
  await done();
}
