import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect } from "../scripts/lib.mjs";

const DESKTOP = [1440, 1280, 1165, 1024, 900, 761];
const PHONE = [760, 600, 390, 320];
const LOCALES = [
  ["zh", "/"],
  ["en", "/en/"],
];
const SHOTS = new Set(["dark zh 1165", "dark zh 390", "light en 1165", "light en 390", "dark zh 761"]);

function measureFooter() {
  const textRect = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el.firstChild ?? el);
    const r = range.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
  };
  const round = (n) => Math.round(n * 10) / 10;
  const card = document.querySelector(".fcard");
  const cs = getComputedStyle(card);
  const c = card.getBoundingClientRect();
  const cols = [...document.querySelectorAll(".fcols ul")].map((ul) => {
    const u = ul.getBoundingClientRect();
    const kicker = ul.querySelector(".kicker").getBoundingClientRect();
    const links = [...ul.querySelectorAll("li a")];
    const texts = links.map(textRect);
    const hits = links.map((a) => a.getBoundingClientRect());
    return {
      ul: { left: u.left, right: u.right, center: (u.left + u.right) / 2 },
      kickerTop: kicker.top,
      firstLinkTop: texts[0].top,
      texts,
      hits,
      names: links.map((a) => a.firstChild.textContent),
      lineBox: texts.map((t) => round(t.height)),
      textGap: texts.slice(1).map((t, i) => round(t.top - texts[i].bottom)),
      hitHeight: hits.map((h) => round(h.height)),
      hitWidth: hits.map((h) => round(h.width)),
    };
  });
  const [left, right] = cols;
  const news = left.names.findIndex((n) => /新聞|News/.test(n));
  const blocks = [".fsig", ".fcta"].map((s) => document.querySelector(s).getBoundingClientRect());
  const boxes = [...cols.flatMap((col) => col.texts), ...blocks];
  let overlaps = 0;
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps++;
    }
  return {
    padL: parseFloat(cs.paddingLeft),
    padR: parseFloat(cs.paddingRight),
    kickerTopDiff: round(Math.abs(left.kickerTop - right.kickerTop)),
    firstLinkTopDiff: round(Math.abs(left.firstLinkTop - right.firstLinkTop)),
    leftInset: round(Math.min(...left.texts.map((t) => t.left), ...left.hits.map((h) => h.left)) - c.left),
    rightInset: round(c.right - Math.max(...right.texts.map((t) => t.right), ...right.hits.map((h) => h.right))),
    newsOffCenter: round(Math.abs((left.texts[news].left + left.texts[news].right) / 2 - left.ul.center)),
    left: { lineBox: left.lineBox, textGap: left.textGap, hitHeight: left.hitHeight, minHitWidth: Math.min(...left.hitWidth) },
    right: { lineBox: right.lineBox, textGap: right.textGap, hitHeight: right.hitHeight, minHitWidth: Math.min(...right.hitWidth) },
    overlaps,
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cardOverflow: card.scrollWidth - card.clientWidth,
  };
}

function measureMenu() {
  const textRect = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el.firstChild ?? el);
    const r = range.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
  };
  const round = (n) => Math.round(n * 10) / 10;
  const sheet = document.querySelector("#mnav");
  const social = [...sheet.querySelectorAll(".social a")];
  const texts = social.map(textRect);
  const all = [...sheet.querySelectorAll("a, .kicker")].map((el) => el.getBoundingClientRect());
  const items = [...sheet.querySelectorAll(".pages li"), ...social].map((el) => el.getBoundingClientRect());
  const kicker = sheet.querySelector(".social .kicker").getBoundingClientRect();
  let overlaps = 0;
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps++;
    }
  return {
    socialHit: social.map((a) => round(a.getBoundingClientRect().height)),
    socialGap: texts.slice(1).map((t, i) => round(t.top - texts[i].bottom)),
    socialLeftOffKicker: round(Math.max(...texts.map((t) => Math.abs(t.left - kicker.left)))),
    overlaps,
    outsideX: all.filter((r) => r.left < 0 || r.right > innerWidth + 0.5).length,
    firstTop: round(all[0].top),
    sheetOverflowX: sheet.scrollWidth - sheet.clientWidth,
  };
}

function ctaState() {
  const sheet = document.querySelector("#mnav");
  const cta = sheet.querySelector(".cta");
  const r = cta.getBoundingClientRect();
  const x = (r.left + r.right) / 2;
  const y = (r.top + r.bottom) / 2;
  return {
    lenisStopped: window.__lenis?.isStopped ?? null,
    scrollTop: Math.round(sheet.scrollTop),
    scrollMax: sheet.scrollHeight - sheet.clientHeight,
    ctaTop: Math.round(r.top),
    ctaBottom: Math.round(r.bottom),
    hittable: y >= 0 && y < innerHeight && document.elementFromPoint(x, y)?.closest(".cta") === cta,
  };
}

async function touchSwipeUp(page, width, height) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await cdp.send("Input.synthesizeScrollGesture", { x: Math.round(width / 2), y: Math.round(height * 0.75), yDistance: -Math.round(height * 0.5), gestureSourceType: "touch", repeatCount: 3, repeatDelayMs: 100 });
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await cdp.detach();
}

let failed = 0;
const tryStep = (step, label, fn) => step(label, fn).catch(() => (failed += 1));

for (const theme of ["dark", "light"]) {
  const { page, step, done, dir } = await open(`footer-layout/${theme}`, { viewport: { width: 1280, height: 900 }, colorScheme: theme });
  try {
    for (const [locale, path] of LOCALES) {
      await page.goto(path);
      for (const width of [...DESKTOP, ...PHONE]) {
        await page.setViewportSize({ width, height: width > 760 ? 900 : 844 });
        await page.locator(".fcard").scrollIntoViewIfNeeded();
        await page.waitForTimeout(150);
        await tryStep(step, `${theme} ${locale} ${width}px: footer kickers and first links share a top, links spaced with ≥44px targets, inset ≥ card padding, no overflow or overlap`, async () => {
          const m = await page.evaluate(measureFooter);
          expect(m.kickerTopDiff <= 2, `kicker top diff ${m.kickerTopDiff}`);
          expect(m.firstLinkTopDiff <= 2, `first link top diff ${m.firstLinkTopDiff}`);
          for (const side of [m.left, m.right]) {
            expect(Math.min(...side.hitHeight) >= 44, `hit height ${side.hitHeight}`);
            expect(side.minHitWidth >= 44, `hit width ${side.minHitWidth}`);
            expect(Math.min(...side.textGap) >= 8, `text gap ${side.textGap}`);
          }
          expect(m.leftInset >= m.padL - 0.5 && m.rightInset >= m.padR - 0.5, `inset ${m.leftInset}/${m.rightInset} < padding ${m.padL}/${m.padR}`);
          if (width > 760) expect(m.newsOffCenter <= 1, `news label off column centre by ${m.newsOffCenter}`);
          expect(m.overlaps === 0, `${m.overlaps} overlapping boxes`);
          expect(m.docOverflow === 0 && m.cardOverflow === 0, `overflow doc ${m.docOverflow} card ${m.cardOverflow}`);
          return m;
        });
        if (SHOTS.has(`${theme} ${locale} ${width}`)) {
          await page.waitForFunction(() => document.querySelector(".sig-reveal")?.getAttribute("width") === "760", null, { timeout: 5000 });
          const footer = page.locator("footer.foot");
          await footer.screenshot({ path: join(dir, `footer-${locale}-${width}.png`) });
          writeFileSync(join(dir, `footer-${locale}-${width}.aria.txt`), await footer.ariaSnapshot());
        }
      }
    }
    for (const [locale, path] of LOCALES) {
      for (const [width, height] of [
        [390, 844],
        [320, 568],
        [639, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        await page.waitForFunction(() => !!window.__lenis, null, { timeout: 5000 });
        await page.locator("#mnav").evaluate((el) => el.classList.contains("open")).then(async (isOpen) => {
          if (!isOpen) await page.getByRole("button", { name: locale === "zh" ? "開啟選單" : /menu/i }).click();
        });
        await page.locator("#mnav .social a").last().waitFor({ state: "visible" });
        await tryStep(step, `${theme} ${locale} ${width}×${height}: menu sheet socials have ≥44px targets and start on the kicker's left edge, nothing overlaps or leaves the sides`, async () => {
          const m = await page.evaluate(measureMenu);
          expect(Math.min(...m.socialHit) >= 44, `social hit ${m.socialHit}`);
          expect(m.socialLeftOffKicker <= 1, `social labels start ${m.socialLeftOffKicker}px off the kicker's left edge`);
          expect(m.overlaps === 0, `${m.overlaps} overlaps`);
          expect(m.outsideX === 0 && m.sheetOverflowX === 0, `${m.outsideX} items past the sides, overflow x ${m.sheetOverflowX}`);
          expect(m.firstTop >= 0, `top of the sheet cut off at ${m.firstTop}`);
          return m;
        });
        await tryStep(step, `${theme} ${locale} ${width}×${height}: with Lenis stopped by the open menu, scrolling the sheet with the mouse wheel, then (setup: sheet back to the top) a touch swipe, makes 預約聊聊 hittable`, async () => {
          const start = await page.evaluate(ctaState);
          expect(start.lenisStopped === true, `Lenis is not running and stopped: ${start.lenisStopped}`);
          if (start.scrollMax <= 0) {
            expect(start.hittable, `CTA not hittable without scrolling: ${JSON.stringify(start)}`);
            return { start };
          }
          expect(!start.hittable, `CTA already hittable before scrolling: ${JSON.stringify(start)}`);
          await page.mouse.move(width / 2, height / 2);
          for (let i = 0; i < 6; i++) {
            await page.mouse.wheel(0, 200);
            await page.waitForTimeout(80);
          }
          await page.waitForTimeout(300);
          const wheel = await page.evaluate(ctaState);
          await page.locator("#mnav").evaluate((el) => (el.scrollTop = 0));
          await touchSwipeUp(page, width, height);
          await page.waitForTimeout(500);
          const touch = await page.evaluate(ctaState);
          expect(wheel.hittable && wheel.scrollTop > 0 && touch.hittable && touch.scrollTop > 0, `CTA not reached: ${JSON.stringify({ wheel, touch })}`);
          return { start, wheel, touch };
        });
        if (theme === "dark" && width === 390) await page.screenshot({ path: join(dir, `menu-${locale}-390.png`) });
        await page.keyboard.press("Escape");
      }
    }
  } finally {
    await done();
  }
}
expect(failed === 0, `${failed} footer-layout steps failed`);
