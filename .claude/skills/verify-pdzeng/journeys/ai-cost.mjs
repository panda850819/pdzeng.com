import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect, URL as BASE } from "../scripts/lib.mjs";
import { prices as parsed } from "../../../../lib/ai-cost/prices";
import { questions } from "../../../../lib/ai-cost/questions";

const REPO = join(import.meta.dir, "../../../..");
const raw = JSON.parse(readFileSync(join(REPO, "content/ai-cost/prices.json"), "utf8"));
const SITE = "https://pdzeng.com";
const CALC = "/tools/ai-cost/";
const updatedAt = [raw.fx, ...raw.plans, ...raw.models].map((r) => r.checkedAt).sort().at(-1);
const fx = raw.fx.usdTwd;
const rates = (id) => raw.models.find((m) => m.id === id);
const ntd = (amount) => `NT$${Math.round(amount).toLocaleString("en-US")}`;
const twd = (usd) => ntd(usd * fx);
const planTwd = ({ amount, currency }) => (currency === "TWD" ? amount : amount * fx);
const chatUsd = (m) => (5_000 * m.inputPerMTok + 2_000 * m.outputPerMTok) / 1_000_000;
const sessionUsd = (m) => (200_000 * m.inputPerMTok + 1_800_000 * m.cacheReadPerMTok + 40_000 * m.outputPerMTok) / 1_000_000;
const opus = rates("claude-opus-5-6");
const maxTwd = planTwd(raw.plans.find((p) => p.id === "claude-max").price);
const maxBreakEven = Math.floor(maxTwd / (sessionUsd(opus) * fx));
const mtokUsd = (m) => (750_000 * m.inputPerMTok + 250_000 * m.outputPerMTok) / 1_000_000;
const proTwd = planTwd(raw.plans.find((p) => p.id === "claude-pro").price);
const proBreakEven = proTwd / (mtokUsd(opus) * fx);

const jsonLd = (page) =>
  page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent)));

const faqEntries = (blocks) => {
  const faqs = blocks.filter((b) => b["@type"] === "FAQPage");
  expect(faqs.length === 1, `FAQPage blocks: ${faqs.length}`);
  const entries = faqs[0].mainEntity.map((q) => ({ name: q.name, text: q.acceptedAnswer?.text }));
  expect(entries.length > 0 && entries.every((e) => e.name && e.text), `FAQ entries ${JSON.stringify(entries).slice(0, 200)}`);
  return entries;
};

const ogImage = async (page, path) => {
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  const url = new globalThis.URL(og);
  expect(url.origin === SITE && url.pathname === `${path}opengraph-image`, `og:image ${og}`);
  const res = await fetch(`${BASE}${url.pathname}${url.search}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const png = bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  expect(res.status === 200 && res.headers.get("content-type") === "image/png" && png, `og fetch ${res.status} ${res.headers.get("content-type")}`);
  return { og: url.pathname, type: res.headers.get("content-type"), bytes: bytes.length };
};

const settled = (page) => page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));

const { page, step, capture, done, errors } = await open("ai-cost", { viewport: { width: 1280, height: 900 }, colorScheme: "light" });
const status = page.getByRole("status");
const maxRow = page.locator('tr[data-plan="claude-max"]');

try {
  await step("open /tools/ai-cost/: H1, update date, canonical, og:image, WebApplication and FAQPage JSON-LD", async () => {
    const res = await page.goto(CALC);
    expect(res.status() === 200, `status ${res.status()}`);
    const h1 = (await page.getByRole("heading", { level: 1 }).textContent()).trim();
    expect(h1.startsWith("AI 訂閱 vs API 成本計算機"), `h1 ${h1}`);
    const updated = (await page.locator(".ai-cost > header .now-updated").textContent()).trim();
    expect(updated === `價格更新於 ${updatedAt}`, `updated ${updated}`);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical === `${SITE}${CALC}`, `canonical ${canonical}`);
    const blocks = await jsonLd(page);
    const app = blocks.find((b) => b["@type"] === "WebApplication");
    expect(app?.name === "AI 訂閱 vs API 成本計算機" && app.url === `${SITE}${CALC}`, `app ${JSON.stringify(app)?.slice(0, 160)}`);
    expect(app.offers?.price === "0" && app.offers?.priceCurrency === "TWD" && app.dateModified === updatedAt, `offers ${JSON.stringify(app.offers)}`);
    const faq = faqEntries(blocks);
    expect(faq.length === questions.length, `faq ${faq.length}`);
    return { h1, updated, canonical, ldTypes: blocks.map((b) => b["@type"]), faq: faq.length, ...(await ogImage(page, CALC)) };
  });
  const before = await step("default state: 300 chats on gpt-6.2-sol", async () => {
    const text = (await status.textContent()).trim();
    const expected = twd(300 * chatUsd(rates("gpt-6.2-sol")));
    expect(text.includes("gpt-6.2-sol") && text.includes(expected), `status ${text}`);
    return { status: text, expected };
  });
  await capture("01-calc-default-1280-light", page.locator(".ai-cost"));

  await step(`switch to agent sessions, type 60, pick Claude Opus 5.6: API ${twd(60 * sessionUsd(opus))}, Max wins above ${maxBreakEven}`, async () => {
    await page.locator(".ai-calc-units label", { hasText: "Claude Code／agent 工作階段" }).click();
    expect(await page.getByRole("radio", { name: "Claude Code／agent 工作階段" }).isChecked(), "radio not checked");
    await page.getByRole("spinbutton", { name: "每月用量" }).fill("60");
    await page.getByRole("combobox", { name: "模型" }).selectOption({ label: "Claude Opus 5.6" });
    const text = (await status.textContent()).trim();
    const api = twd(60 * sessionUsd(opus));
    expect(text !== before.status && text.includes("Claude Opus 5.6") && text.includes("60 次工作階段") && text.includes(api), `status ${text}`);
    const breakEven = (await maxRow.locator('[data-cell="break-even"]').textContent()).trim();
    expect(breakEven === `每月超過 ${maxBreakEven} 次工作階段`, `break-even ${breakEven}`);
    const verdict = (await maxRow.locator('[data-cell="verdict"]').textContent()).trim();
    expect(verdict === `訂閱省 ${ntd(60 * sessionUsd(opus) * fx - maxTwd)}`, `verdict ${verdict}`);
    const plans = await page.locator("tr[data-plan]").evaluateAll((rows) => rows.map((r) => r.dataset.plan));
    expect(plans.every((id) => id.startsWith("claude-")), `plans ${plans}`);
    return { status: text, maxBreakEven: breakEven, maxVerdict: verdict, plans };
  });
  await step("drop to 40 sessions: below the break-even, the API is cheaper than Max", async () => {
    await page.getByRole("spinbutton", { name: "每月用量" }).fill("40");
    const text = (await status.textContent()).trim();
    expect(text.includes(twd(40 * sessionUsd(opus))), `status ${text}`);
    const verdict = (await maxRow.locator('[data-cell="verdict"]').textContent()).trim();
    expect(verdict === `API 省 ${ntd(maxTwd - 40 * sessionUsd(opus) * fx)}`, `verdict ${verdict}`);
    return { status: text, maxVerdict: verdict };
  });
  await step("a decimal session count drops to a whole number on blur; million tokens keep decimals", async () => {
    const count = page.getByRole("spinbutton", { name: "每月用量" });
    expect((await count.getAttribute("step")) === "1", `session step ${await count.getAttribute("step")}`);
    await count.fill("2.9");
    await count.blur();
    const sessions = await count.inputValue();
    const sessionStatus = (await status.textContent()).trim();
    expect(sessions === "2" && sessionStatus.includes("2 次工作階段"), `sessions ${sessions} status ${sessionStatus}`);
    await page.locator(".ai-calc-units label", { hasText: "直接輸入百萬 token" }).click();
    expect((await count.getAttribute("step")) === "any", `mtok step ${await count.getAttribute("step")}`);
    await count.fill("2.5");
    await count.blur();
    const mtok = await count.inputValue();
    const mtokStatus = (await status.textContent()).trim();
    const mtokTwd = twd(2.5 * mtokUsd(opus));
    expect(mtok === "2.5" && mtokStatus.includes("2.5 百萬 token") && mtokStatus.includes(mtokTwd), `mtok ${mtok} status ${mtokStatus}`);
    return { sessions, sessionStatus, mtok, mtokStatus };
  });
  await step(`2.2 MTok of Claude Opus 5.6 sits between ${Math.floor(proBreakEven)} and the exact Pro break-even: the API is cheaper`, async () => {
    expect(Math.floor(proBreakEven) < 2.2 && 2.2 < proBreakEven, `pro break-even ${proBreakEven} no longer brackets 2.2`);
    await page.getByRole("spinbutton", { name: "每月用量" }).fill("2.2");
    await page.getByRole("combobox", { name: "模型" }).selectOption({ label: "Claude Opus 5.6" });
    const proRow = page.locator('tr[data-plan="claude-pro"]');
    const text = (await status.textContent()).trim();
    expect(text.includes("2.2 百萬 token") && text.includes(twd(2.2 * mtokUsd(opus))), `status ${text}`);
    const breakEven = (await proRow.locator('[data-cell="break-even"]').textContent()).trim();
    const shown = proBreakEven.toLocaleString("en-US", { maximumFractionDigits: 2 });
    expect(breakEven === `每月超過 ${shown} 百萬 token`, `break-even ${breakEven}`);
    const verdict = (await proRow.locator('[data-cell="verdict"]').textContent()).trim();
    const saving = proTwd - 2.2 * mtokUsd(opus) * fx;
    expect(saving > 0 && verdict === `API 省 ${ntd(saving)}`, `verdict ${verdict}`);
    return { status: text, proBreakEven: breakEven, proVerdict: verdict };
  });
  await page.locator(".ai-calc-units label", { hasText: "Claude Code／agent 工作階段" }).click();
  await page.getByRole("spinbutton", { name: "每月用量" }).fill("60");

  for (const width of [1280, 390]) {
    for (const scheme of ["light", "dark"]) {
      await step(`calculator at ${width} ${scheme}: no page overflow`, async () => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.locator(".ai-calc").scrollIntoViewIfNeeded();
        await settled(page);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow === 0, `overflow ${overflow}`);
        return { width, scheme, overflow };
      });
      await capture(`02-calc-${width}-${scheme}`);
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });

  await step("FAQ link opens the first question page", async () => {
    await page.goto(CALC);
    await page.locator(".faq details").first().getByRole("link", { name: "看完整計算 →" }).click();
    await page.waitForURL(`**${CALC}${questions[0].slug}/`);
    return { landed: new globalThis.URL(page.url()).pathname };
  });

  for (const q of questions) {
    const path = `${CALC}${q.slug}/`;
    await step(`${path}: H1, answer first, canonical, og:image, FAQPage JSON-LD`, async () => {
      const res = await page.goto(path);
      expect(res.status() === 200, `status ${res.status()}`);
      const h1 = (await page.getByRole("heading", { level: 1 }).textContent()).trim();
      expect(h1 === q.question, `h1 ${h1}`);
      const answer = (await page.locator("article > p").first().textContent()).trim();
      expect(answer === q.answer(parsed) && /NT\$[\d,.]+/.test(answer), `answer ${answer.slice(0, 80)}`);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical === `${SITE}${path}`, `canonical ${canonical}`);
      const blocks = await jsonLd(page);
      const faq = faqEntries(blocks);
      expect(faq.length === 1 && faq[0].name === h1 && faq[0].text === answer, `faq ${JSON.stringify(faq).slice(0, 160)}`);
      const tables = await page.locator(".ai-table caption").allTextContents();
      return { h1, answerNumbers: answer.match(/NT\$[\d,.]+|US\$[\d,.]+|\d[\d,]* 次/g), canonical, ldTypes: blocks.map((b) => b["@type"]), tables, ...(await ogImage(page, path)) };
    });
  }
  await page.goto(`${CALC}${questions[3].slug}/`);
  await capture("03-question-1280-light");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await settled(page);
  await capture("04-question-390-dark");

  await step("back link returns to the calculator", async () => {
    await page.getByRole("link", { name: "AI 訂閱 vs API 成本計算機" }).first().click();
    await page.waitForURL(`**${CALC}`);
    return { landed: new globalThis.URL(page.url()).pathname };
  });
  await step("no console errors across the run", async () => {
    expect(errors.length === 0, errors.join(" | ").slice(0, 300));
    return { consoleErrors: errors.length };
  });
} finally {
  await done();
}
