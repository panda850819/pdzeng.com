import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { companyUrl } from "../../../../lib/companies.ts";
import { jobs } from "../../../../lib/home-data.ts";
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
    const links = [...front.matchAll(/- label: "(.*)"\n\s+url: "(.*)"/g)].map(([, label, url]) => ({ label, url }));
    return { slug: field("slug"), order: Number(front.match(/^order: (\d+)$/m)[1]), fields: ["title", "summary", "company", "role", "period"].map(field), lines, links };
  })
  .sort((a, b) => a.order - b.order);

const HEADER_HEIGHT = 76;
const { page, step, capture, done } = await open("about-cases", { viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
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
  await step("outbound links match the case files, open in a new tab, and Yei's is its lib/companies.ts site", async () => {
    const links = {};
    for (const c of cases) {
      for (const { label, url } of c.links) {
        const link = page.locator(`#${c.slug}`).getByRole("link", { name: new RegExp(`^${label.replace(/[.]/g, "\\.")}\\s*（開新分頁）$`) });
        links[label] = `${await link.getAttribute("href")} ${await link.getAttribute("target")}`;
        expect(links[label] === `${url} _blank`, `${label}: ${links[label]}`);
      }
    }
    expect(JSON.stringify(Object.keys(links)) === JSON.stringify(["tonx.ai", "kton.io", "yei.finance"]), `labels ${Object.keys(links)}`);
    expect(links["yei.finance"] === `${companyUrl("Yei Finance")} _blank`, `yei.finance: ${links["yei.finance"]}`);
    return links;
  });
  await step("經歷 links each company to its site; FDC and YuStar stay plain text", async () => {
    const career = page.locator('section[aria-labelledby="about-career"]');
    const links = await career.locator("a.about-co").evaluateAll((els) => els.map((a) => ({ name: (() => { const c = a.cloneNode(true); c.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((n) => n.remove()); return c.textContent.trim(); })(), href: a.getAttribute("href"), target: a.target })));
    for (const l of links) expect(l.href === companyUrl(l.name) && l.target === "_blank", JSON.stringify(l));
    const plain = await career.locator("span.about-co").allTextContents();
    expect(JSON.stringify(plain) === JSON.stringify(jobs.filter((j) => !companyUrl(j.company)).map((j) => j.company)), `plain ${plain}`);
    const intro = await page.getByRole("link", { name: /^WalkinCat\s*（開新分頁）$/ }).first().getAttribute("href");
    expect(intro === companyUrl("WalkinCat"), `intro WalkinCat ${intro}`);
    return { linked: [...new Set(links.map((l) => `${l.name} → ${l.href}`))], plain, introWalkinCat: intro };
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
