import { inflateSync } from "node:zlib";
import { companyUrl } from "../../../../lib/companies.ts";
import { jobs } from "../../../../lib/home-data.ts";
import { open, expect } from "../scripts/lib.mjs";

const GA_ID = "G-ZV83MTE5NJ";
const CF_TOKEN = "38e7151a756240b685069959ec84a274";

function decodePng(buf) {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const chunks = [];
  for (let at = 8; at < buf.length; ) {
    const len = buf.readUInt32BE(at);
    if (buf.toString("ascii", at + 4, at + 8) === "IDAT") chunks.push(buf.subarray(at + 8, at + 8 + len));
    at += len + 12;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  const bpp = buf[25] === 6 ? 4 : 3;
  const stride = width * bpp;
  const px = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const type = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[(y - 1) * stride + x - bpp] : 0;
      const p = a + b - c;
      const pr = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
      px[y * stride + x] = (v + [0, a, b, (a + b) >> 1, pr][type]) & 255;
    }
  }
  return (x, y) => [...px.subarray(y * stride + x * bpp, y * stride + x * bpp + 3)];
}

const luminance = ([r, g, b]) => {
  const ch = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

const textContrast = (page) =>
  page.evaluate(() => {
    const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    const rgba = (css) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
    const backdrop = (el) => {
      const layers = [];
      for (let n = el; n; n = n.parentElement) {
        const c = rgba(getComputedStyle(n).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      return layers.reverse().reduce((acc, c) => over(c, acc), [255, 255, 255, 1]);
    };
    const lum = ([r, g, b]) => {
      const ch = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
    };
    const out = [];
    const walker = document.createTreeWalker(document.querySelector(".home"), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const el = node.parentElement;
      if (!node.textContent.trim() || !el.checkVisibility() || el.closest(".terminal-intro, [aria-hidden='true']")) continue;
      const bg = backdrop(el);
      const fg = over(rgba(getComputedStyle(el).color), bg);
      const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      out.push({ text: node.textContent.trim().slice(0, 24), ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100 });
    }
    out.sort((a, b) => a.ratio - b.ratio);
    const telegram = out.filter((o) => o.text === "Telegram").map((o) => o.ratio);
    return { nodes: out.length, lowest: out.slice(0, 3), telegram: [...new Set(telegram)] };
  });

async function markRings(page) {
  const marks = await page.locator(".hero .chip img.mark").evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { label: el.parentElement.textContent.trim(), left: Math.round(r.left), top: r.top, h: r.height };
    }),
  );
  const shot = decodePng(await page.screenshot());
  const pageBg = shot(5, 5);
  return marks.map((m) => {
    const y = Math.round(m.top + m.h / 2);
    const ring = shot(m.left - 1, y);
    const chip = shot(m.left - 3, y);
    return { label: m.label, ring, chip, ringVsChip: ratio(ring, chip), ringVsPage: ratio(ring, pageBg) };
  });
}

for (const scheme of ["light", "dark"]) {
  const { page, step, capture, done, analyticsStubbed } = await open(`home-page-${scheme}`, { colorScheme: scheme });
  const trackerHits = () => analyticsStubbed.map((u) => new URL(u).host + new URL(u).pathname);
  try {
    await step(`open / in system ${scheme}`, async () => {
      await page.goto("/");
      await page.locator(".hero .chip img.mark").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1500);
      return { theme: await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme) };
    });
    await capture(`01-home-${scheme}`);

    await step("every home text node is at least 4.5:1 (canvas sRGB, composited backdrop)", async () => {
      const r = await textContrast(page);
      expect(r.lowest[0].ratio >= 4.5, `lowest ${JSON.stringify(r.lowest[0])}`);
      expect(r.telegram.every((v) => v >= 4.5), `Telegram ${r.telegram}`);
      return r;
    });

    await step("hero logo marks: ring pixel vs chip and page pixels", async () => {
      await page.locator(".hero").scrollIntoViewIfNeeded();
      const rings = await markRings(page);
      expect(rings.length === 3, `marks ${rings.length}`);
      if (scheme === "dark") expect(rings.every((m) => m.ringVsChip >= 3 && m.ringVsPage >= 3), "ring under 3:1");
      return rings;
    });
    await page.locator(".hero").screenshot({ path: `${process.env.PDZ_EVIDENCE}/home-page-${scheme}/02-hero-${scheme}.png` });

    await step("hero chips and 工作 list link each company to its site", async () => {
      const read = (sel) => page.locator(sel).evaluateAll((els) => els.map((a) => ({ name: (() => { const c = a.cloneNode(true); c.querySelectorAll(".sr-only, [aria-hidden='true']").forEach((n) => n.remove()); return c.textContent.trim(); })(), href: a.getAttribute("href"), target: a.target })));
      const chips = await read(".hero a.chip");
      const work = await read(".jobs a.co");
      for (const l of [...chips.filter((c) => companyUrl(c.name)), ...work]) expect(l.href === companyUrl(l.name) && l.target === "_blank", JSON.stringify(l));
      const plain = jobs.filter((j) => !companyUrl(j.company)).map((j) => j.company);
      expect(work.length === jobs.length - plain.length, `work links ${JSON.stringify(work)}`);
      return { chips: chips.map((c) => `${c.name} → ${c.href}`), work: [...new Set(work.map((l) => `${l.name} → ${l.href}`))], plain };
    });

    await step("GA4 and Cloudflare beacon each requested once (stubbed, nothing sent out)", async () => {
      const attrs = await page.evaluate(() => ({
        gtag: [...document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]')].map((s) => s.src),
        beacon: [...document.querySelectorAll('script[src*="cloudflareinsights.com/beacon.min.js"]')].map((s) => s.dataset.cfBeacon),
        dataLayer: (window.dataLayer ?? []).map((a) => Array.from(a)[0]),
      }));
      const hits = trackerHits();
      expect(attrs.gtag.length === 1 && attrs.gtag[0].endsWith(`id=${GA_ID}`), `gtag ${attrs.gtag}`);
      expect(attrs.beacon.length === 1 && JSON.parse(attrs.beacon[0]).token === CF_TOKEN, `beacon ${attrs.beacon}`);
      expect(hits.filter((h) => h.includes("gtag")).length === 1 && hits.filter((h) => h.includes("beacon")).length === 1, `hits ${hits}`);
      return { ...attrs, hits };
    });

    await step("client navigation to /about/ does not load either script again", async () => {
      await page.getByRole("navigation", { name: "主選單" }).getByRole("link", { name: "關於" }).click();
      await page.waitForURL(/\/about\/$/);
      await page.waitForTimeout(800);
      const scripts = await page.evaluate(() => document.querySelectorAll('script[src*="googletagmanager"], script[src*="cloudflareinsights"]').length);
      const hits = trackerHits();
      expect(scripts === 2 && hits.length === 2, `scripts ${scripts} hits ${hits}`);
      return { url: page.url(), scripts, hits };
    });
  } finally {
    await done();
  }
}

const heroLines_ = (page) =>
  page.evaluate(() => {
    const h1 = document.querySelector(".hero h1");
    const stmts = [...document.querySelectorAll(".hero p.stmt")];
    const hero = document.querySelector(".hero").getBoundingClientRect();
    const split = document.querySelector(".split").getBoundingClientRect();
    const mid = (r) => (r.top + r.bottom) / 2;
    return {
      briefs: document.querySelectorAll(".hero .brief").length,
      text: document.querySelector(".hero").textContent,
      visible: stmts.every((p) => p.checkVisibility({ opacityProperty: true, visibilityProperty: true })),
      h1FontSize: parseFloat(getComputedStyle(h1).fontSize),
      bodyFontSize: parseFloat(getComputedStyle(document.querySelector(".home")).fontSize),
      stmtFontSizes: stmts.map((p) => parseFloat(getComputedStyle(p).fontSize)),
      chips: [...document.querySelectorAll(".hero .chip")].map((chip) => {
        const line = chip.closest("p.stmt");
        const probeMid = (place) => {
          const probe = document.createElement("span");
          probe.textContent = "字";
          chip[place](probe);
          const m = mid(probe.getBoundingClientRect());
          probe.remove();
          return m;
        };
        const chipMid = mid(chip.getBoundingClientRect());
        return {
          name: chip.textContent.trim(),
          ratio: Math.round((parseFloat(getComputedStyle(chip).fontSize) / parseFloat(getComputedStyle(line).fontSize)) * 100) / 100,
          centreOffset: Math.round(Math.min(...["before", "after"].map((p) => Math.abs(chipMid - probeMid(p)))) * 10) / 10,
        };
      }),
      viewport: innerWidth,
      pageScrollWidth: document.documentElement.scrollWidth,
      gapHeroToSplit: Math.round(split.top - hero.bottom),
    };
  });

const checkHero = (r) => {
  expect(r.briefs === 0 && !r.text.includes("US$22.5M"), `brief still rendered ${r.briefs}`);
  expect(r.visible, "statement lines not visible");
  expect(r.stmtFontSizes.length === 2 && r.stmtFontSizes.every((f) => f < r.h1FontSize && f > r.bodyFontSize), `stmt ${r.stmtFontSizes} h1 ${r.h1FontSize} body ${r.bodyFontSize}`);
  expect(r.chips.length === 4 && r.chips.every((c) => c.ratio === 0.8 && c.centreOffset <= 4), `chips ${JSON.stringify(r.chips)}`);
  expect(r.pageScrollWidth <= r.viewport && r.gapHeroToSplit >= 0, `layout ${JSON.stringify(r)}`);
  return r;
};

for (const [label, viewport] of [["desktop", { width: 1280, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  for (const scheme of ["light", "dark"]) {
    const name = `home-hero-lines-${label}-${scheme}`;
    const { page, step, capture, done } = await open(name, { viewport, colorScheme: scheme });
    try {
      await step(`${viewport.width}px ${scheme}: no brief under the h1; the two lines sit between h1 and body size; chips at 0.8em, centred on the text, no overflow`, async () => {
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(800);
        return checkHero(await heroLines_(page));
      });
      await capture(`01-home-${label}-${scheme}`);
      await page.locator(".hero").screenshot({ path: `${process.env.PDZ_EVIDENCE}/${name}/02-hero-${label}-${scheme}.png` });
    } finally {
      await done();
    }
  }
}

{
  const { page, step, capture, done } = await open("home-hero-lines-intro", { skipIntro: false });
  try {
    await step("first visit: terminal intro plays, then the hero lines show", async () => {
      await page.goto("/");
      await page.locator("[data-terminal-intro]").waitFor({ state: "visible" });
      await page.locator("[data-terminal-intro]").waitFor({ state: "detached", timeout: 15000 });
      await page.waitForTimeout(300);
      const seen = await page.evaluate(() => localStorage.getItem("pdzeng:terminal-intro"));
      expect(seen === "1", `intro flag ${seen}`);
      return { seen, ...checkHero(await heroLines_(page)) };
    });
    await capture("01-home-after-intro");
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("home-hero-lines-reduced", { skipIntro: false });
  try {
    await step("reduced motion, first visit: no intro, hero lines visible at once", async () => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const r = checkHero(await heroLines_(page));
      await page.waitForTimeout(600);
      const intro = await page.locator("[data-terminal-intro]").count();
      expect(intro === 0, `intro nodes ${intro}`);
      return { intro, ...r };
    });
    await capture("01-home-reduced");
  } finally {
    await done();
  }
}

for (const [label, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  for (const scheme of ["light", "dark"]) {
    const { page, step, capture, done } = await open(`home-status-${label}-${scheme}`, { viewport, colorScheme: scheme });
    try {
      await step(`${label} ${scheme}: the availability line sits inside the hero, links Calendly, and nothing overflows`, async () => {
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        const line = page.locator(".hero .avail");
        const text = (await line.textContent()).replace("（開新分頁）", "");
        const link = line.getByRole("link", { name: /^約個 Call 聊聊\s*（開新分頁）$/ });
        const href = await link.getAttribute("href");
        expect(text === "目前開放：營運與 AI 導入的全職或顧問合作。其他合作或想法也歡迎約個 Call 聊聊。合作方式 →更新於 2026-12-15", text);
        expect(href === "https://calendly.com/pdzeng/meetings", href);
        const r = await page.evaluate(() => ({
          band: !!document.querySelector(".status"),
          h1: parseFloat(getComputedStyle(document.querySelector(".hero h1")).fontSize),
          align: getComputedStyle(document.querySelector(".hero")).textAlign,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        expect(!r.band && r.align !== "center" && r.scrollWidth <= viewport.width, JSON.stringify(r));
        return { text, href, ...r };
      });
      await capture(`01-status-${label}-${scheme}`);
      if (label === "mobile") {
        await step(`mobile ${scheme}: 工作 rows are compact and 工作之外 folds into one row of chips`, async () => {
          const r = await page.evaluate(() => {
            const jobs = document.querySelector(".jobs").getBoundingClientRect().height;
            const chips = [...document.querySelectorAll(".offs b")].map((b) => b.getBoundingClientRect());
            const details = [...document.querySelectorAll(".offs span")].map((s) => s.getBoundingClientRect().width);
            return { jobsHeight: Math.round(jobs), chipRows: new Set(chips.map((c) => Math.round(c.top))).size, detailWidths: details, scrollWidth: document.documentElement.scrollWidth };
          });
          expect(r.jobsHeight <= 420, `jobs list ${r.jobsHeight}px`);
          expect(r.chipRows === 1 && r.detailWidths.every((w) => w <= 1), JSON.stringify(r));
          expect(r.scrollWidth <= 390, `horizontal scroll ${r.scrollWidth}`);
          return r;
        });
        await page.locator(".split").screenshot({ path: `${process.env.PDZ_EVIDENCE}/home-status-${label}-${scheme}/02-split-${scheme}.png` });
      }
      await step(`${label} ${scheme}: Yei Finance shows 2026.01–08, not a current role`, async () => {
        const yei = await page.locator(".jobs li").first().textContent();
        expect(yei.includes("2026.01–08"), yei);
        return { yei: yei.replace("（開新分頁）", "") };
      });
    } finally {
      await done();
    }
  }
}

{
  const { page, step, capture, done } = await open("home-cases", { viewport: { width: 1280, height: 900 } });
  try {
    await step("案例 is section 01, two cards each leading with one result", async () => {
      await page.goto("/");
      const heads = await page.locator(".sh").evaluateAll((els) => els.map((e) => `${e.querySelector(".n").textContent} ${e.querySelector("h2").textContent}`));
      const cards = await page.locator(".case-cards a").evaluateAll((els) => els.map((a) => ({ result: a.querySelector(".case-result").textContent, href: a.getAttribute("href") })));
      expect(JSON.stringify(heads) === JSON.stringify(["01 案例", "02 工作", "03 工作之外", "04 寫作"]), JSON.stringify(heads));
      expect(cards.length === 2 && cards[0].result === "團隊 10 → 50 人" && cards[1].result === "月結 2 週 → 3–5 天", JSON.stringify(cards));
      return { heads, cards };
    });
    await page.locator(".cases").scrollIntoViewIfNeeded();
    await capture("01-cases");
    await step("click the Yei card: lands on /about/ with the Yei case in view", async () => {
      await page.locator(".case-cards a", { hasText: "月結" }).click();
      await page.waitForURL(/\/about\/#yei-ops-with-ai$/);
      await page.waitForTimeout(800);
      const top = await page.locator("#yei-ops-with-ai").evaluate((el) => Math.round(el.getBoundingClientRect().top));
      expect(top >= 0 && top < 900, `case top ${top}`);
      return { url: new globalThis.URL(page.url()).pathname + new globalThis.URL(page.url()).hash, top };
    });
    await capture("02-about-yei");
    await step("home 隨口說 shows three posts, none a bare link or a single word", async () => {
      await page.goto("/");
      const heads = await page.locator(".posts .p").allTextContents();
      expect(heads.length === 3 && heads.every((h) => h.trim().length >= 8 && !/^https?:\/\//.test(h.trim())), JSON.stringify(heads));
      return { heads };
    });
    await step("合作方式 → in the hero opens /work-with-me/", async () => {
      await page.locator(".hero .avail").getByRole("link", { name: "合作方式 →" }).click();
      await page.waitForURL(/\/work-with-me\/$/);
      return { url: new globalThis.URL(page.url()).pathname };
    });
  } finally {
    await done();
  }
}

for (const { path, viewport } of [
  { path: "/", viewport: { width: 1280, height: 900 } },
  { path: "/", viewport: { width: 390, height: 844 } },
  { path: "/en/", viewport: { width: 1280, height: 900 } },
]) {
  const name = `home-posts-source-${path === "/" ? "zh" : "en"}-${viewport.width}`;
  const { page, context, step, capture, done } = await open(name, { viewport });
  await context.route(/^https:\/\/t\.me\//, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }));
  try {
    await step(`${path} at ${viewport.width}px: each 隨口說 post links Telegram, and a post with a link preview adds its own source link beside it`, async () => {
      await page.goto(path);
      const rows = await page.locator(".posts li").evaluateAll((lis) =>
        lis.map((li) => ({
          links: [...li.querySelectorAll("a")].map((a) => ({ href: a.getAttribute("href"), cls: a.className, name: a.textContent, height: Math.round(a.getBoundingClientRect().height) })),
          nested: li.querySelectorAll("a a").length,
        })),
      );
      expect(rows.length === 3 && rows.every((r) => r.nested === 0), JSON.stringify(rows));
      for (const r of rows) {
        expect(/^https:\/\/t\.me\/pdzeng_talk\/\d+$/.test(r.links[0].href), JSON.stringify(r));
        expect(r.links.length <= 2, JSON.stringify(r));
        if (r.links[1]) expect(r.links[1].cls === "src" && r.links[1].href !== r.links[0].href && r.links[1].height >= 44, JSON.stringify(r.links[1]));
      }
      expect(rows.some((r) => r.links.length === 2), "no post with a source link today");
      return rows.map((r) => r.links.map((l) => `${l.href.slice(0, 60)} [${l.name}] ${l.height}px`));
    });
    await page.locator(".posts").scrollIntoViewIfNeeded();
    await capture("01-posts");
    await step("Tab goes post → its source link → next post; both show a 2px outline; clicking the post opens Telegram", async () => {
      const row = page.locator(".posts li").filter({ has: page.locator("a.src") }).first();
      const post = row.locator("a").first();
      await post.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const focused = () => page.evaluate(() => ({ href: document.activeElement.getAttribute("href"), outline: `${getComputedStyle(document.activeElement).outlineStyle} ${getComputedStyle(document.activeElement).outlineWidth}` }));
      const first = await focused();
      await page.keyboard.press("Tab");
      const second = await focused();
      await capture("02-focus-source");
      expect(first.href === (await post.getAttribute("href")) && first.outline === "solid 2px", JSON.stringify(first));
      expect(second.href === (await row.locator("a.src").getAttribute("href")) && second.outline === "solid 2px", JSON.stringify(second));
      const popup = page.waitForEvent("popup");
      await post.click();
      const tab = await popup;
      const opened = tab.url();
      await tab.close();
      expect(opened === first.href, `post → ${opened}`);
      return { first, second, opened };
    });
  } finally {
    await done();
  }
}
