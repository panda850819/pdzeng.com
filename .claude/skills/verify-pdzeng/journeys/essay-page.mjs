import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const sources = JSON.parse(readFileSync(join(REPO, "content/writing-sources.json"), "utf8"));
const fulltext = JSON.parse(readFileSync(join(REPO, "content/writing-fulltext.json"), "utf8"));
const originals = JSON.parse(readFileSync(join(REPO, "lib/substack-originals.json"), "utf8"));
const readable = JSON.parse(readFileSync(join(REPO, "lib/essay-slugs.json"), "utf8"));
const namedSlug = new Map([...Object.entries(originals), ...Object.entries(readable)].map(([slug, url]) => [url, slug]));
const essays = [...sources.substack]
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .map((post) => ({ ...post, path: `/writing/${namedSlug.get(post.url) ?? post.url.split("/p/")[1]}/` }));
const SUBSCRIBE = ["https://pdzeng.substack.com/subscribe", "https://pdzeng.substack.com/feed", "https://pdzeng.com/rss.xml"];
const WIDTHS = [
  { width: 390, height: 844 },
  { width: 1165, height: 900 },
  { width: 1440, height: 900 },
];

const sourceChars = (page, html) =>
  page.evaluate((raw) => {
    const doc = new DOMParser().parseFromString(raw, "text/html");
    doc.querySelectorAll(".subscription-widget-wrap-editor, .image-link-expand, p.button-wrapper").forEach((el) => el.remove());
    return doc.body.textContent.replace(/\s+/g, "").length;
  }, html);

const renderedChars = (page) => page.locator(".essay-body").evaluate((el) => el.textContent.replace(/\s+/g, "").length);

const loadAllImages = (page) =>
  page.locator(".essay-body").evaluate(async (body) => {
    const imgs = [...body.querySelectorAll("img")];
    for (const img of imgs) {
      img.scrollIntoView({ block: "center" });
      if (!img.complete) {
        await new Promise((done) => {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        });
      }
      await img.decode().catch(() => {});
    }
    window.scrollTo(0, 0);
    await new Promise((settled) => setTimeout(settled, 300));
    return { total: imgs.length, broken: imgs.filter((img) => !img.naturalWidth).map((img) => img.currentSrc || img.src) };
  });

const overflow = (page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const body = document.querySelector(".essay-body").getBoundingClientRect();
    const wide = [...document.querySelectorAll(".essay-body *")].filter(
      (el) => !el.closest("pre code") && el.getBoundingClientRect().right > body.right + 1,
    ).length;
    const scrollingCode = [...document.querySelectorAll(".essay-body pre")].filter((pre) => pre.scrollWidth > pre.clientWidth).length;
    return { pageOverflow: root.scrollWidth - root.clientWidth, wideInBody: wide, scrollingCode };
  });

const desktop = await open("essay-page", { viewport: { width: 1165, height: 900 }, colorScheme: "dark" });
const { page, step, capture } = desktop;
try {
  const counts = [];
  for (const essay of essays) {
    await step(`${essay.path}: full text, images, links, pager (1165, dark)`, async () => {
      const res = await page.goto(essay.path);
      expect(res.status() === 200, `status ${res.status()}`);
      const h1 = (await page.getByRole("heading", { level: 1 }).textContent()).trim();
      expect(h1 === essay.title, `h1 ${h1}`);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical === `https://pdzeng.com${essay.path}`, `canonical ${canonical}`);
      const feed = await page.locator('head link[rel="alternate"][type="application/rss+xml"]').getAttribute("href");
      expect(feed === "https://pdzeng.com/rss.xml", `rss alternate ${feed}`);
      const ld = (await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent)))).find(
        (node) => node["@type"] === "BlogPosting",
      );
      expect(ld.url === canonical && ld.sameAs === essay.url && ld.isBasedOn === essay.url, `json-ld ${ld.url} ${ld.sameAs}`);

      const source = await sourceChars(page, fulltext[essay.url]);
      const rendered = await renderedChars(page);
      expect(rendered >= source && rendered - source <= Math.max(60, source * 0.01), `chars ${rendered} vs ${source}`);
      const images = await loadAllImages(page);
      expect(images.broken.length === 0, `broken images ${images.broken.slice(0, 3).join(" ")}`);

      const foot = page.locator(".essay-foot");
      const origin = foot.getByRole("link", { name: /在 Substack 讀原文/ });
      expect((await foot.locator(".essay-origin").textContent()).includes("首發於 Substack"), "首發於 Substack line missing");
      expect((await origin.getAttribute("href")) === essay.url, `origin ${await origin.getAttribute("href")}`);
      const subscribe = foot.getByRole("region", { name: "訂閱新文章" }).getByRole("link");
      const subscribeHrefs = await subscribe.evaluateAll((links) => links.map((a) => a.getAttribute("href")));
      expect(JSON.stringify(subscribeHrefs) === JSON.stringify(SUBSCRIBE), `subscribe ${subscribeHrefs}`);

      const i = essays.indexOf(essay);
      const pager = foot.getByRole("navigation", { name: "上一篇／下一篇" });
      const hrefOf = (rel) => pager.locator(`a[rel="${rel}"]`).evaluateAll((links) => links[0]?.getAttribute("href") ?? null);
      const prev = await hrefOf("prev");
      const next = await hrefOf("next");
      expect(prev === (essays[i + 1]?.path ?? null) && next === (essays[i - 1]?.path ?? null), `pager prev ${prev} next ${next}`);
      counts.push({ path: essay.path, source, rendered });
      return { sourceChars: source, renderedChars: rendered, images: images.total, prev, next };
    });
  }

  await step("first essay: capture the top of the page once its images have loaded (1165, dark)", async () => {
    await page.goto(essays[0].path);
    return { path: essays[0].path, ...(await loadAllImages(page)) };
  });
  await capture("01-essay-top-1165-dark");
  await step("click 上一篇 at the end of the newest essay", async () => {
    await page.locator(".essay-foot").scrollIntoViewIfNeeded();
    await capture("02-essay-foot-1165-dark", page.locator(".essay-foot"));
    await page.getByRole("navigation", { name: "上一篇／下一篇" }).getByRole("link", { name: /上一篇/ }).click();
    await page.waitForURL(`**${essays[1].path}`);
    return { landed: new URL(page.url()).pathname, h1: (await page.getByRole("heading", { level: 1 }).textContent()).trim() };
  });
  await step("/substack/ list opens the essay on this site, in the same tab", async () => {
    await page.goto("/substack/");
    const first = page.locator(".art-row").first();
    const attrs = { href: await first.getAttribute("href"), target: await first.getAttribute("target") };
    await first.click();
    await page.waitForURL(`**${essays[0].path}`);
    return { ...attrs, landed: new URL(page.url()).pathname };
  });
  await step("header 寫作 is the current page on an essay", async () => {
    const current = await page.getByRole("navigation", { name: "主選單" }).locator('[aria-current="page"]').textContent();
    expect(current.trim() === "寫作", `current ${current}`);
    return { current: current.trim() };
  });
} finally {
  await desktop.done();
}

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of WIDTHS) {
    const run = await open(`essay-page-${viewport.width}-${colorScheme}`, { viewport, colorScheme });
    try {
      await run.step(`no horizontal overflow on all ${essays.length} essays (${viewport.width}, ${colorScheme})`, async () => {
        const bad = [];
        let scrollingCode = 0;
        for (const essay of essays) {
          await run.page.goto(essay.path);
          const got = await overflow(run.page);
          scrollingCode += got.scrollingCode;
          if (got.pageOverflow > 0 || got.wideInBody > 0) bad.push({ path: essay.path, ...got });
        }
        expect(bad.length === 0, `overflow ${JSON.stringify(bad.slice(0, 3))}`);
        return { checked: essays.length, overflowing: 0, codeBlocksScrollingInside: scrollingCode };
      });
      await run.page.goto(essays[0].path);
      await loadAllImages(run.page);
      await run.capture(`essay-top-${viewport.width}-${colorScheme}`);
      await run.page.locator(".essay-foot").scrollIntoViewIfNeeded();
      await run.page.screenshot({ path: join(run.dir, `essay-foot-${viewport.width}-${colorScheme}.png`) });
    } finally {
      await run.done();
    }
  }
}
