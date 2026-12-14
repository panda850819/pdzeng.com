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

try {
  await step("open /cv/ (Chinese, default)", () => checkCv("/cv/", "曾暐傑 Panda Zeng", "監事"));
  await capture("cv-zh-top");
  await tonxStep();
  await page.locator('section[aria-labelledby="cv-experience"] h3', { hasText: /^TONX$/ }).scrollIntoViewIfNeeded();
  await capture("cv-zh-tonx");
  await step("switch EN goes to /cv/en/", async () => {
    await page.locator("[data-cv-lang-switch] a", { hasText: "EN" }).click();
    await page.waitForURL(/\/cv\/en\/$/);
    return { url: new globalThis.URL(page.url()).pathname };
  });
  await step("open /cv/en/ (English)", () => checkCv("/cv/en/", "Panda Zeng", "Board Supervisor"));
  await capture("cv-en-top");
  await tonxStep();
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
