import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const WORK = join(REPO, "content/work");
const cases = readdirSync(WORK)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const raw = readFileSync(join(WORK, name), "utf8");
    const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const field = (key) => front.match(new RegExp(`^${key}: "(.*)"$`, "m"))?.[1];
    const lines = body.split("\n").map((l) => l.replace(/^#+\s*/, "").trim()).filter(Boolean);
    return { slug: field("slug"), order: Number(front.match(/^order: (\d+)$/m)[1]), fields: ["title", "summary", "company", "role", "period"].map(field), lines };
  })
  .sort((a, b) => a.order - b.order);

const TRACKERS = /googletagmanager\.com|google-analytics\.com|cloudflareinsights\.com/;
const HEADER_HEIGHT = 76;
const { context, page, step, capture, done } = await open("about-cases", { viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
await context.route(TRACKERS, (route) => route.fulfill({ status: 204, body: "" }));
const section = page.locator("#cases");

try {
  await step("open /about/#yei-ops-with-ai: the case title lands below the fixed header", async () => {
    await page.goto("/about/#yei-ops-with-ai");
    const heading = page.getByRole("heading", { level: 3, name: /先自己想清楚/ });
    await heading.waitFor();
    await page.waitForTimeout(300);
    const box = await heading.boundingBox();
    expect(box && box.y >= HEADER_HEIGHT && box.y < 900, `title at y=${box?.y}`);
    return { titleY: Math.round(box.y), scrollY: await page.evaluate(() => Math.round(scrollY)) };
  });
  await step("#cases, then both case anchors, in order", async () => {
    const ids = await page.evaluate(() => [...document.querySelectorAll("#cases > article")].map((a) => a.id));
    expect(JSON.stringify(ids) === JSON.stringify(cases.map((c) => c.slug)), `ids ${ids}`);
    const heading = await section.getByRole("heading", { level: 2 }).innerText();
    expect(heading === "案例", `heading ${heading}`);
    return { heading, ids };
  });
  for (const c of cases) {
    await step(`#${c.slug} shows its whole case file`, async () => {
      const text = await page.locator(`#${c.slug}`).innerText();
      const missing = [...c.fields, ...c.lines].filter((s) => !text.includes(s));
      expect(missing.length === 0, `missing: ${missing.join(" | ")}`);
      return { lines: c.lines.length, chars: text.replace(/\s/g, "").length };
    });
  }
  await step("outbound links open in a new tab", async () => {
    const links = {};
    for (const name of ["tonx.ai", "kton.io", "yei.finance"]) {
      const link = section.getByRole("link", { name, exact: true });
      links[name] = `${await link.getAttribute("href")} ${await link.getAttribute("target")}`;
      expect(links[name] === `https://${name} _blank`, `${name}: ${links[name]}`);
    }
    return links;
  });
  await step("no borders anywhere in the section (dark)", async () => {
    const bordered = await page.evaluate(() =>
      [document.getElementById("cases"), ...document.querySelectorAll("#cases *")]
        .filter((el) => ["Top", "Right", "Bottom", "Left"].some((s) => getComputedStyle(el)[`border${s}Width`] !== "0px"))
        .map((el) => el.tagName + "." + el.className),
    );
    expect(bordered.length === 0, `bordered: ${bordered.join(", ")}`);
    return { bordered: 0 };
  });
  await section.scrollIntoViewIfNeeded();
  await capture("01-cases-dark", section);
  await step("flip to light with the header button", async () => {
    await page.getByRole("button", { name: "切換亮暗主題" }).click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
    return { theme: await page.evaluate(() => document.documentElement.dataset.theme) };
  });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await capture("02-cases-light", section);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about/#tonx-ops-from-zero");
  await page.waitForTimeout(300);
  await capture("03-cases-mobile", section);
} finally {
  await done();
}
