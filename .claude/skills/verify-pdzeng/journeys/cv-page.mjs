import { companyUrl } from "../../../../lib/companies.ts";
import { open, expect } from "../scripts/lib.mjs";

const { page, step, capture, done } = await open("cv-page");

async function checkCv(path, name, board) {
  await page.goto(path);
  await page.getByRole("heading", { level: 1, name }).waitFor();
  const summary = await page.locator("header p").last().textContent();
  expect(summary && summary.length > 80, "summary missing");
  const roles = await page.locator('section[aria-labelledby="cv-experience"] [data-role]').evaluateAll((els) =>
    els.map((el) => ({
      title: el.querySelector("h3, h4")?.textContent.trim(),
      period: el.querySelector("p.tabular-nums")?.textContent.trim(),
      bullets: el.parentElement.querySelectorAll(":scope > ul > li").length,
    })),
  );
  expect(roles.length > 0 && roles.every((r) => r.title && r.period), JSON.stringify(roles));
  const others = roles.filter((r) => !r.title.startsWith(board));
  expect(roles.length - others.length === 1, `board seat: ${JSON.stringify(roles)}`);
  expect(others.every((r) => r.bullets > 0), `missing: ${JSON.stringify(others.filter((r) => !r.bullets))}`);
  for (const id of ["cv-achievements", "cv-education", "cv-skills"]) {
    expect((await page.locator(`section[aria-labelledby="${id}"] li, section[aria-labelledby="${id}"] h3`).count()) > 0, `${id} empty`);
  }
  return { path, lang: await page.locator("[lang].page").getAttribute("lang"), roles: roles.length, bullets: others.reduce((n, r) => n + r.bullets, 0) };
}

const companyLinksStep = (path) =>
  step(`${path}: company names link to their site once, in a new tab`, async () => {
    const section = page.locator('section[aria-labelledby="cv-experience"]');
    const names = [...new Set((await section.locator("h3").allTextContents()).map((t) => t.replace(/\s*(（開新分頁）|\(opens in new tab\))$/, "").split(" · ").at(-1).trim()))];
    const links = await section.locator("a").evaluateAll((els) => els.map((a) => ({ name: (() => { const c = a.cloneNode(true); c.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((n) => n.remove()); return c.textContent.trim(); })(), href: a.getAttribute("href"), target: a.target, rel: a.rel })));
    for (const name of names) {
      const url = companyUrl(name);
      const mine = links.filter((l) => l.name === name);
      if (url) expect(mine.length === 1 && mine[0].href === url && mine[0].target === "_blank" && mine[0].rel === "noreferrer", `${name}: ${JSON.stringify(mine)}`);
      else expect(mine.length === 0, `${name} should be plain text: ${JSON.stringify(mine)}`);
    }
    expect(links.length === names.filter((n) => companyUrl(n)).length, `extra links: ${JSON.stringify(links)}`);
    return { linked: links.map((l) => `${l.name} → ${l.href}`), plain: names.filter((n) => !companyUrl(n)) };
  });

const tonxStep = () =>
  step("TONX roles render as one company entry", async () => {
    const tonx = page.locator('section[aria-labelledby="cv-experience"] > ol > li').filter({ has: page.locator("h3", { hasText: /^TONX\s*(（開新分頁）|\(opens in new tab\))?$/ }) });
    expect((await tonx.count()) === 1, "TONX should be one entry");
    const span = (await tonx.locator(":scope > div p.tabular-nums").textContent()).trim();
    const sub = await tonx.locator("h4").allTextContents();
    expect(span === "2023/07 – 2025/12", span);
    expect(sub.join("|") === "People & Ops Lead|Operations", sub.join("|"));
    return { span, roles: sub };
  });

const KTON = {
  "/cv/": ["並負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週", "負責 KTON 的 US$22.5M 跨國合作協議法務與談判："],
  "/en/cv/": ["owned legal and negotiation for a US$22.5M partnership agreement", "Owned legal and negotiation for KTON's US$22.5M multinational partnership agreement, handling"],
};
const RETIRED_KTON = ["主導" + " KTON", "完成" + " US$22.5M", "Closed" + " a US$22.5M", "closed" + " a US$22.5M"];

const ktonStep = (path) =>
  step(`${path}: the US$22.5M agreement reads as owning legal and negotiation in summary and TONX bullet`, async () => {
    const [summaryLine, bulletLine] = KTON[path];
    const summary = await page.locator("header p").last().textContent();
    const bullets = await page.locator('section[aria-labelledby="cv-experience"] ul.list-disc > li').allTextContents();
    const kton = bullets.filter((b) => b.includes("US$22.5M"));
    const body = await page.locator("main").textContent();
    expect(summary.includes(summaryLine), summary);
    expect(kton.length === 1 && kton[0].trim().startsWith(bulletLine), JSON.stringify(kton));
    const retired = RETIRED_KTON.filter((w) => body.includes(w));
    expect(retired.length === 0, `retired KTON wording on page: ${retired}`);
    return { summary: summaryLine, bullet: kton[0].trim().slice(0, 90) };
  });

try {
  await step("open /cv/ (Chinese, default)", () => checkCv("/cv/", "曾暐傑 Panda Tseng", "監事"));
  await capture("cv-zh-top");
  await companyLinksStep("/cv/");
  await tonxStep();
  await page.locator('section[aria-labelledby="cv-experience"] h3', { hasText: /^TONX\s*(（開新分頁）|\(opens in new tab\))?$/ }).scrollIntoViewIfNeeded();
  await capture("cv-zh-tonx");
  await ktonStep("/cv/");
  await step("header EN switch goes to /en/cv/, served as <html lang=\"en\">", async () => {
    await page.getByRole("link", { name: /^EN\s*（切換到英文版）$/ }).click();
    await page.waitForURL(/\/en\/cv\/$/);
    return { url: new globalThis.URL(page.url()).pathname };
  });
  await step("open /en/cv/ (English)", async () => {
    const r = await checkCv("/en/cv/", "Panda Tseng", "Board Supervisor");
    const htmlLang = await page.evaluate(() => document.documentElement.lang);
    expect(htmlLang === "en", `html lang ${htmlLang}`);
    return { ...r, htmlLang };
  });
  await capture("cv-en-top");
  await companyLinksStep("/en/cv/");
  await tonxStep();
  await page.locator('section[aria-labelledby="cv-experience"] h3', { hasText: /^TONX\s*(（開新分頁）|\(opens in new tab\))?$/ }).scrollIntoViewIfNeeded();
  await capture("cv-en-tonx");
  await ktonStep("/en/cv/");
  await step("header 中 switch goes back to /cv/, where 關於 is the current nav item", async () => {
    await page.getByRole("link", { name: /^中\s*\(switch to Chinese\)$/ }).click();
    await page.waitForURL((u) => u.pathname === "/cv/");
    const current = await page.getByRole("navigation", { name: "主選單" }).locator('[aria-current="page"]').textContent();
    expect(current === "關於", current);
    return { url: new globalThis.URL(page.url()).pathname, current, htmlLang: await page.evaluate(() => document.documentElement.lang) };
  });
} finally {
  await done();
}

for (const scheme of ["light", "dark"]) {
  const run = await open(`cv-page-${scheme}`, { colorScheme: scheme });
  try {
    for (const [path, tag] of [["/cv/", "zh"], ["/en/cv/", "en"]]) {
      await run.step(`${path} in system ${scheme}: experience with linked company names, Yei Finance hovered`, async () => {
        await run.page.goto(path);
        const section = run.page.locator('section[aria-labelledby="cv-experience"]');
        await run.page.evaluate(() => scrollTo(0, document.getElementById("cv-experience").getBoundingClientRect().top + scrollY - 100));
        await run.page.evaluate(() => document.fonts.ready);
        await section.locator("a.cv-co", { hasText: "Yei Finance" }).hover();
        const underline = await section.locator("a.cv-co", { hasText: "Yei Finance" }).evaluate((a) => getComputedStyle(a).textDecorationColor === getComputedStyle(a).color);
        expect(underline, "hovered company link should show its underline");
        return { scheme: await run.page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), links: await section.locator("a.cv-co").count(), hoverUnderline: underline };
      });
      await run.capture(`cv-${tag}-experience-${scheme}`);
    }
  } finally {
    await run.done();
  }
}
