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
    return { items: await items.count() };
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
  await step("load 24 more", async () => {
    await page.getByRole("button", { name: "載入更早的短貼" }).click();
    await page.waitForFunction(() => document.querySelectorAll("main ul:last-of-type > li").length >= 48);
    return { items: await items.count() };
  });
  await step("back to list", async () => {
    await listBtn.click();
    expect((await stored()) === "list", `stored ${await stored()}`);
    return { stored: await stored() };
  });
} finally {
  await done();
}
