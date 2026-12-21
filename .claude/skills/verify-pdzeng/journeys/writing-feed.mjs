import { readFileSync } from "node:fs";
import { sourceCardFromText } from "../../../../lib/link-preview.ts";
import { ANALYTICS, open, expect } from "../scripts/lib.mjs";

const sources = JSON.parse(readFileSync(new globalThis.URL("../../../../content/writing-sources.json", import.meta.url), "utf8"));
const newestFirst = [...sources.telegram].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const firstPage = newestFirst.slice(0, 24);
const hasOwnText = (post) => post.description.replace(/https?:\/\/\S+/g, "").trim().length > 0;
const cardsElsewhere = (post) => {
  const card = sourceCardFromText(post.description);
  return Boolean(card) && !card.targetUrl.startsWith("https://t.me/");
};
const fallback = newestFirst.find((post) => !post.preview && hasOwnText(post) && cardsElsewhere(post));
const native = firstPage.find((post) => post.preview && post.preview.targetUrl !== post.url && post !== fallback);
const imageOnly = firstPage.find((post) => post.preview && post.preview.targetUrl === post.url && !sourceCardFromText(post.description));
const imageWithLink = ["5345", "5347"].map((id) => sources.telegram.find((post) => post.id === id));

const { page, step, capture, done } = await open("writing-feed");
const listBtn = page.getByRole("button", { name: "列表檢視" });
const gridBtn = page.getByRole("button", { name: "格狀檢視" });
const items = page.locator("main ul").last().locator(":scope > li");
const stored = () => page.evaluate(() => localStorage.getItem("writing-view"));

try {
  await step("open /writing/: list view, first 24 items", async () => {
    await page.goto("/writing/");
    await listBtn.waitFor();
    expect((await listBtn.getAttribute("aria-pressed")) === "true", "list not pressed");
    expect((await items.count()) === 24, `items ${await items.count()}`);
    const hrefs = await items.locator("a.post-link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs.length === 24 && hrefs.every((href) => /^https:\/\/t\.me\/pdzeng_talk\//.test(href)), `hrefs ${JSON.stringify(hrefs)}`);
    const profile = await page.locator('main .art-lede a[href="https://x.com/pdzeng"]').count();
    expect(profile === 1, `x profile links ${profile}`);
    return { items: await items.count(), xProfileLink: profile };
  });
  await capture("list");
  await step("switch to grid", async () => {
    await gridBtn.click();
    expect((await gridBtn.getAttribute("aria-pressed")) === "true", "grid not pressed");
    expect((await stored()) === "grid", `stored ${await stored()}`);
    return { stored: await stored(), cards: await items.count() };
  });
  await capture("grid");
  await step("reload keeps grid", async () => {
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[aria-label="格狀檢視"]')?.getAttribute("aria-pressed") === "true");
    return { stored: await stored() };
  });
  await capture("grid-after-reload");
  await step("load 24 more from the static feed page", async () => {
    const firstHrefs = await items.locator("a.post-link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    const response = page.waitForResponse((res) => new URL(res.url()).pathname === "/writing/items/1.json");
    await page.getByRole("button", { name: "載入更早的短貼" }).click();
    const feed = await response;
    await page.waitForFunction(() => document.querySelectorAll("main ul:last-of-type > li").length >= 48);
    const hrefs = await items.locator("a.post-link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    const added = hrefs.slice(firstHrefs.length);
    expect(feed.status() === 200, `feed status ${feed.status()}`);
    expect((await items.count()) === 48, `items ${await items.count()}`);
    expect(added.length === 24 && added.every((href) => /^https:\/\/t\.me\/pdzeng_talk\//.test(href)), `added ${JSON.stringify(added)}`);
    expect(new Set(hrefs).size === hrefs.length, "duplicate hrefs after load");
    return { feed: `${feed.status()} ${new URL(feed.url()).pathname}`, items: await items.count(), firstAdded: added[0], lastAdded: added.at(-1) };
  });
  await capture("grid-after-more");
  await step("back to list", async () => {
    await listBtn.click();
    expect((await stored()) === "list", `stored ${await stored()}`);
    return { stored: await stored() };
  });
} finally {
  await done();
}

const TELEGRAM_CDN = /^https:\/\/cdn\d*\.telesco\.pe\//;
const STUB_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const stubOutside = (context) =>
  Promise.all([
    context.route(/^https:\/\//, (route) =>
      ANALYTICS.test(route.request().url()) ? route.fallback() : route.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }),
    ),
    context.route(TELEGRAM_CDN, (route) => route.fulfill({ status: 200, contentType: "image/png", body: STUB_PNG })),
  ]);
const firstVisiblePostLink = (page) => page.locator("a.post-link").filter({ visible: true }).first();
const rowOf = (page, post) => page.locator("main ul").last().locator(":scope > li").filter({ has: page.locator(`a.post-link[href="${post.url}"]`) });
const loadUntilShown = async (page, post, more) => {
  let loads = 0;
  while (!(await page.locator(`a.post-link[href="${post.url}"]`).count()) && loads < 10) {
    const before = await page.locator("a.post-link").count();
    await page.getByRole("button", { name: more }).click();
    await page.waitForFunction((n) => document.querySelectorAll("a.post-link").length > n, before);
    loads += 1;
  }
  return loads;
};
const popupAfter = async (page, click) => {
  const popup = page.waitForEvent("popup");
  await click();
  const tab = await popup;
  const url = tab.url();
  await tab.close();
  return url;
};

for (const { locale, path, view, viewport, openPost, newTab, more } of [
  { locale: "zh", path: "/writing/", view: "list", viewport: { width: 1280, height: 900 }, openPost: "在 Telegram 看原貼文", newTab: "（開新分頁）", more: "載入更早的短貼" },
  { locale: "zh", path: "/writing/", view: "grid", viewport: { width: 1280, height: 900 }, openPost: "在 Telegram 看原貼文", newTab: "（開新分頁）", more: "載入更早的短貼" },
  { locale: "zh", path: "/writing/", view: "list", viewport: { width: 390, height: 844 }, openPost: "在 Telegram 看原貼文", newTab: "（開新分頁）", more: "載入更早的短貼" },
  { locale: "en", path: "/en/writing/", view: "list", viewport: { width: 1280, height: 900 }, openPost: "Open the original Telegram post", newTab: " (opens in new tab)", more: "Load older posts" },
  { locale: "en", path: "/en/writing/", view: "grid", viewport: { width: 1280, height: 900 }, openPost: "Open the original Telegram post", newTab: " (opens in new tab)", more: "Load older posts" },
]) {
  const name = `writing-feed-source-card-${locale}-${view}-${viewport.width}`;
  const { page, context, step, capture, done } = await open(name, { viewport });
  await stubOutside(context);
  try {
    await step(`${path} ${view} at ${viewport.width}px (view preloaded in localStorage as setup): no link sits inside another link`, async () => {
      await page.addInitScript((v) => localStorage.setItem("writing-view", v), view);
      await page.goto(path);
      await firstVisiblePostLink(page).waitFor();
      if (view === "grid") await page.waitForFunction(() => document.querySelector("main ul:last-of-type")?.classList.contains("grid"));
      const loads = await loadUntilShown(page, fallback, more);
      const nested = await page.locator("a a").count();
      expect(nested === 0, `nested anchors ${nested}`);
      return { nested, loads, fallback: fallback.url, native: native.url, imageOnly: imageOnly?.url ?? null };
    });
    const row = rowOf(page, fallback);
    const card = row.locator("a.source-card");
    const post = row.locator("a.post-link");
    const target = sourceCardFromText(fallback.description);
    await row.scrollIntoViewIfNeeded();
    await capture(`01-${view}`);
    await step(`${fallback.url} (no Telegram preview) shows a ${target.siteName} source card; the two links have their own names`, async () => {
      const cardHref = await card.getAttribute("href");
      const postHref = await post.getAttribute("href");
      const cardName = await card.evaluate((a) => a.textContent);
      const postName = await post.evaluate((a) => a.textContent);
      expect(cardHref === target.targetUrl && postHref === fallback.url, `card ${cardHref} post ${postHref}`);
      expect(cardName === `${target.siteName}${newTab}` && postName.endsWith(newTab) && !postName.includes("http"), `names ${cardName} | ${postName}`);
      expect((await card.getAttribute("rel")) === "noreferrer" && (await card.getAttribute("target")) === "_blank", "card rel/target");
      const box = await card.boundingBox();
      expect(box.height >= 44, `card height ${box.height}`);
      return { postHref, postName, cardHref, cardName, cardHeight: Math.round(box.height) };
    });
    await step("click the source card: opens the linked page; click the post text and the date: open Telegram", async () => {
      const fromCard = await popupAfter(page, () => card.click());
      const fromText = await popupAfter(page, () => post.click());
      const fromDate = await popupAfter(page, () => row.locator("time").click({ force: true }));
      expect(fromCard === target.targetUrl, `card → ${fromCard}`);
      expect(fromText === fallback.url && fromDate === fallback.url, `text → ${fromText}, date → ${fromDate}`);
      return { fromCard, fromText, fromDate };
    });
    await step("Tab reaches the post link, then the source card; each shows a 2px focus outline", async () => {
      await post.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const first = await page.evaluate(() => ({ href: document.activeElement.getAttribute("href"), outline: getComputedStyle(document.activeElement.closest(".post-card")).outlineStyle + " " + getComputedStyle(document.activeElement.closest(".post-card")).outlineWidth }));
      await capture(`02-${view}-focus-post`);
      await page.keyboard.press("Tab");
      const second = await page.evaluate(() => ({ href: document.activeElement.getAttribute("href"), outline: getComputedStyle(document.activeElement).outlineStyle + " " + getComputedStyle(document.activeElement).outlineWidth }));
      await capture(`03-${view}-focus-card`);
      expect(first.href === fallback.url && first.outline === "solid 2px", JSON.stringify(first));
      expect(second.href === target.targetUrl && second.outline === "solid 2px", JSON.stringify(second));
      return { first, second };
    });
    await step(`a native Telegram preview (${native.url}) is two links too; an image-only preview stays one link`, async () => {
      const nativeLinks = await rowOf(page, native).locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(JSON.stringify(nativeLinks) === JSON.stringify([native.url, native.preview.targetUrl]), JSON.stringify(nativeLinks));
      const imageLinks = imageOnly ? await rowOf(page, imageOnly).locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href"))) : null;
      if (imageOnly) expect(JSON.stringify(imageLinks) === JSON.stringify([imageOnly.url]), JSON.stringify(imageLinks));
      const labelled = await page.getByRole("link", { name: openPost }).count();
      return { nativeLinks, imageLinks, postLinksNamedOpenPost: labelled };
    });
    if (viewport.width >= 1280 && imageOnly) {
      await step(`hover, then click the image of an image-only post (${imageOnly.url}): the image never covers the post link, so Telegram opens`, async () => {
        const img = rowOf(page, imageOnly).locator("img").first();
        await img.scrollIntoViewIfNeeded();
        await page.waitForFunction((src) => [...document.images].some((i) => i.src === src && i.complete), imageOnly.preview.imageUrl).catch(() => {});
        const box = await img.boundingBox();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.waitForTimeout(400);
        const hit = await page.evaluate(([px, py]) => {
          const el = document.elementFromPoint(px, py);
          const img = [...document.images].find((i) => { const r = i.getBoundingClientRect(); return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom; });
          return { tag: el.tagName, link: el.closest("a")?.getAttribute("href") ?? null, scale: img ? getComputedStyle(img).scale : null };
        }, [x, y]);
        const opened = await popupAfter(page, () => page.mouse.click(x, y));
        expect(hit.link === imageOnly.url && opened === imageOnly.url, `hit ${JSON.stringify(hit)} opened ${opened}`);
        return { hit, opened };
      });
    }
  } finally {
    await done();
  }
}

for (const { locale, path, view, viewport, more } of [
  { locale: "zh", path: "/writing/", view: "list", viewport: { width: 1280, height: 900 }, more: "載入更早的短貼" },
  { locale: "zh", path: "/writing/", view: "grid", viewport: { width: 1280, height: 900 }, more: "載入更早的短貼" },
  { locale: "zh", path: "/writing/", view: "list", viewport: { width: 390, height: 844 }, more: "載入更早的短貼" },
  { locale: "en", path: "/en/writing/", view: "list", viewport: { width: 1280, height: 900 }, more: "Load older posts" },
  { locale: "en", path: "/en/writing/", view: "grid", viewport: { width: 1280, height: 900 }, more: "Load older posts" },
]) {
  const name = `writing-feed-image-card-${locale}-${view}-${viewport.width}`;
  const { page, context, step, capture, done } = await open(name, { viewport });
  await stubOutside(context);
  try {
    await step(`${path} ${view} at ${viewport.width}px (view preloaded in localStorage as setup): load older pages until ${imageWithLink.map((p) => p.url).join(" and ")} show; no link sits inside another link`, async () => {
      await page.addInitScript((v) => localStorage.setItem("writing-view", v), view);
      await page.goto(path);
      await firstVisiblePostLink(page).waitFor();
      if (view === "grid") await page.waitForFunction(() => document.querySelector("main ul:last-of-type")?.classList.contains("grid"));
      const loads = await loadUntilShown(page, imageWithLink.at(-1), more);
      const nested = await page.locator("a a").count();
      expect(nested === 0, `nested anchors ${nested}`);
      return { loads, nested };
    });
    for (const post of imageWithLink) {
      const target = sourceCardFromText(post.description);
      const row = rowOf(page, post);
      await step(`${post.url} (image-only Telegram preview, link in text) shows a ${target.siteName} source card; links are [post, card] and the image sits outside the card`, async () => {
        await row.scrollIntoViewIfNeeded();
        const links = await row.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        expect(JSON.stringify(links) === JSON.stringify([post.url, target.targetUrl]), JSON.stringify(links));
        const card = row.locator("a.source-card");
        const cardName = await card.evaluate((a) => a.textContent);
        expect(cardName.startsWith(target.siteName), `card name ${cardName}`);
        expect((await card.locator("img").count()) === 0, "image inside the card");
        const box = await card.boundingBox();
        expect(box.height >= 44, `card height ${box.height}`);
        return { links, cardName, cardHeight: Math.round(box.height), images: await row.locator("img").count() };
      });
      await capture(`${post.id}-${view}`, row);
      await step(`${post.url}: clicking the card opens ${target.siteName}; clicking the date and (after hovering) the image opens Telegram`, async () => {
        const center = (locator) => locator.evaluate((el) => el.scrollIntoView({ block: "center" }));
        const fromCard = await popupAfter(page, () => row.locator("a.source-card").click());
        await center(row.locator("time"));
        const fromDate = await popupAfter(page, () => row.locator("time").click({ force: true }));
        const img = row.locator("img").first();
        expect((await img.count()) === 1, "post image missing");
        await center(img);
        const box = await img.boundingBox();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.waitForTimeout(400);
        const hit = await page.evaluate(([px, py]) => document.elementFromPoint(px, py).closest("a")?.getAttribute("href") ?? null, [x, y]);
        const fromImage = await popupAfter(page, () => page.mouse.click(x, y));
        expect(fromCard === target.targetUrl, `card → ${fromCard}`);
        expect(fromDate === post.url, `date → ${fromDate}`);
        expect(hit === post.url && fromImage === post.url, `image hit ${hit} opened ${fromImage}`);
        return { fromCard, fromDate, imageHit: hit, fromImage };
      });
    }
  } finally {
    await done();
  }
}
