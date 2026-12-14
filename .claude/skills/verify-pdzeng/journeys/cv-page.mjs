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
    const names = [...new Set((await section.locator("h3").allTextContents()).map((t) => t.split(" · ").at(-1).trim()))];
    const links = await section.locator("a").evaluateAll((els) => els.map((a) => ({ name: a.textContent.trim(), href: a.getAttribute("href"), target: a.target, rel: a.rel })));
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
    const tonx = page.locator('section[aria-labelledby="cv-experience"] > ol > li').filter({ has: page.locator("h3", { hasText: /^TONX$/ }) });
    expect((await tonx.count()) === 1, "TONX should be one entry");
    const span = (await tonx.locator(":scope > div p.tabular-nums").textContent()).trim();
    const sub = await tonx.locator("h4").allTextContents();
    expect(span === "2023/07 – 2025/12", span);
    expect(sub.join("|") === "People & Ops Lead|Operations", sub.join("|"));
    return { span, roles: sub };
  });

const KTON = {
  "/cv/": ["並負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週", "負責 KTON 的 US$22.5M 跨國合作協議法務與談判："],
  "/cv/en/": ["owned legal and negotiation for a US$22.5M partnership agreement", "Owned legal and negotiation for KTON's US$22.5M multinational partnership agreement, handling"],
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
  await step("open /cv/ (Chinese, default)", () => checkCv("/cv/", "曾暐傑 Panda Zeng", "監事"));
  await capture("cv-zh-top");
  await companyLinksStep("/cv/");
  await tonxStep();
  await page.locator('section[aria-labelledby="cv-experience"] h3', { hasText: /^TONX$/ }).scrollIntoViewIfNeeded();
  await capture("cv-zh-tonx");
  await ktonStep("/cv/");
  await step("switch EN goes to /cv/en/", async () => {
    await page.locator("[data-cv-lang-switch] a", { hasText: "EN" }).click();
    await page.waitForURL(/\/cv\/en\/$/);
    return { url: new globalThis.URL(page.url()).pathname };
  });
  await step("open /cv/en/ (English)", () => checkCv("/cv/en/", "Panda Zeng", "Board Supervisor"));
  await capture("cv-en-top");
  await companyLinksStep("/cv/en/");
  await tonxStep();
  await page.locator('section[aria-labelledby="cv-experience"] h3', { hasText: /^TONX$/ }).scrollIntoViewIfNeeded();
  await capture("cv-en-tonx");
  await ktonStep("/cv/en/");
  await step("switch 中文 goes back to /cv/", async () => {
    await page.locator("[data-cv-lang-switch] a", { hasText: "中文" }).click();
    await page.waitForURL(/\/cv\/$/);
    const current = await page.locator('[data-cv-lang-switch] [aria-current="page"]').textContent();
    expect(current === "中文", current);
    return { url: new globalThis.URL(page.url()).pathname, current };
  });
} finally {
  await done();
}

for (const scheme of ["light", "dark"]) {
  const run = await open(`cv-page-${scheme}`, { colorScheme: scheme });
  try {
    for (const [path, tag] of [["/cv/", "zh"], ["/cv/en/", "en"]]) {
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
