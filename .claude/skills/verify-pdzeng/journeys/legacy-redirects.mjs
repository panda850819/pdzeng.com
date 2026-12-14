import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect, URL } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const map = JSON.parse(readFileSync(join(REPO, "docs/redirect-map.json"), "utf8"));
const originals = JSON.parse(readFileSync(join(REPO, "lib/substack-originals.json"), "utf8"));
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
  for (const path of ["/blog", "/blog/anything-not-in-map", "/notes/x"]) {
    await step(`legacy section ${path}`, () => redirects(path, 301, "https://pdzeng.com/substack/"));
  }
  for (const [slug, target] of Object.entries(originals)) {
    await step(`moved essay /writing/${slug}`, () => redirects(`/writing/${slug}`, 301, target));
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
    ["/work", "https://pdzeng.com/about/#cases"],
    ["/work/", "https://pdzeng.com/about/#cases"],
    ["/work/tonx-ops-from-zero", "https://pdzeng.com/about/#tonx-ops-from-zero"],
    ["/work/tonx-ops-from-zero/", "https://pdzeng.com/about/#tonx-ops-from-zero"],
    ["/work/yei-ops-with-ai", "https://pdzeng.com/about/#yei-ops-with-ai"],
    ["/work/yei-ops-with-ai/", "https://pdzeng.com/about/#yei-ops-with-ai"],
    ["/work/unknown-case/", "https://pdzeng.com/about/#cases"],
  ]) {
    await step(`work case ${path}`, () => redirects(path, 301, location));
  }
  await step("trailing slash /about -> 308 /about/", () => redirects("/about", 308, "/about/"));
  await step("unknown path renders the site 404", async () => {
    const res = await page.goto("/nope/");
    expect(res.status() === 404, `status ${res.status()}`);
    await page.getByRole("heading", { level: 1, name: "This page moved or never existed" }).waitFor();
    await page.getByRole("link", { name: "Back home" }).waitFor();
    const expected = errors.filter((e) => e.includes("status of 404"));
    errors.splice(0, errors.length, ...errors.filter((e) => !e.includes("status of 404")));
    return { status: res.status(), documented404ConsoleLines: expected.length };
  });
  await capture("404");
} finally {
  await done();
}
