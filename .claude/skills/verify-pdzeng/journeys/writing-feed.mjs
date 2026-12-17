import { open, expect } from "../scripts/lib.mjs";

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
    const hrefs = await items.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs.every((href) => /^https:\/\/t\.me\/pdzeng_talk\//.test(href)), `hrefs ${JSON.stringify(hrefs)}`);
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
    const firstHrefs = await items.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    const response = page.waitForResponse((res) => new URL(res.url()).pathname === "/writing/items/1.json");
    await page.getByRole("button", { name: "載入更早的短貼" }).click();
    const feed = await response;
    await page.waitForFunction(() => document.querySelectorAll("main ul:last-of-type > li").length >= 48);
    const hrefs = await items.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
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
