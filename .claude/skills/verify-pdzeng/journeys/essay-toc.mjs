import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const sources = JSON.parse(readFileSync(join(REPO, "content/writing-sources.json"), "utf8"));
const originals = JSON.parse(readFileSync(join(REPO, "lib/substack-originals.json"), "utf8"));
const readable = JSON.parse(readFileSync(join(REPO, "lib/essay-slugs.json"), "utf8"));
const namedSlug = new Map([...Object.entries(originals), ...Object.entries(readable)].map(([slug, url]) => [url, slug]));
const essays = [...sources.substack]
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .map((post) => ({ ...post, path: `/writing/${namedSlug.get(post.url) ?? post.url.split("/p/")[1]}/` }));

const LONG = "/writing/harness-2026-04/";
const MANY = "/writing/2025-year-in-review/";
const NO_HEADINGS = "/writing/same-afternoon/";
const TOC = { name: "目錄" };

const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        let last = -1;
        let stillSince = performance.now();
        const tick = (now) => {
          const y = window.scrollY;
          if (y !== last) stillSince = now;
          last = y;
          if (now - stillSince >= 400) resolve(y);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );

const goReady = async (page, path) => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => window.__lenis || matchMedia("(prefers-reduced-motion: reduce)").matches);
};

const headingState = (page, id) =>
  page.evaluate((target) => {
    const heading = document.getElementById(target);
    const header = document.querySelector(".hdr").getBoundingClientRect();
    return {
      id: target,
      headingTop: Math.round(heading.getBoundingClientRect().top),
      headerBottom: Math.round(header.bottom),
      hash: decodeURIComponent(location.hash),
      focused: document.activeElement === heading,
    };
  }, id);

const expectLanded = (state) => {
  expect(state.hash === `#${state.id}`, `hash ${state.hash}`);
  expect(state.headingTop >= state.headerBottom && state.headingTop <= state.headerBottom + 48, `heading top ${state.headingTop}, header bottom ${state.headerBottom}`);
};

const expectedCurrent = (page) =>
  page.evaluate(() => {
    const ids = [...document.querySelectorAll(".essay-toc-rail a")].map((a) => decodeURIComponent(a.hash.slice(1)));
    const headings = ids.map((id) => document.getElementById(id));
    const line = Number.parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 8;
    let expected = null;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > line) break;
      expected = heading.id;
    }
    const marked = [...document.querySelectorAll('.essay-toc-rail a[aria-current="location"]')].map((a) => decodeURIComponent(a.hash.slice(1)));
    return { scrollY: Math.round(window.scrollY), expected, marked };
  });

const contrast = (page, selector) =>
  page.evaluate((sel) => {
    const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
    const rgb = (color) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    const lum = (c) => {
      const [r, g, b] = c.map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bg = rgb(getComputedStyle(document.body).backgroundColor);
    return [...document.querySelectorAll(sel)].slice(0, 1).map((el) => {
      const fg = rgb(getComputedStyle(el).color);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
    })[0];
  }, selector);

const overflowX = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const counts = [];
const all = await open("essay-toc", { viewport: { width: 1165, height: 900 }, colorScheme: "dark" });
try {
  for (const essay of essays) {
    await all.step(`${essay.path}: outline lists every h2 and h3 of the body, each link resolving to one heading (1165, dark)`, async () => {
      await all.page.goto(essay.path);
      const got = await all.page.evaluate(() => {
        const headings = [...document.querySelectorAll(".essay-body :is(h2, h3)")].map((h) => h.id);
        const navs = [...document.querySelectorAll('nav[aria-label="目錄"]')].map((nav) => [...nav.querySelectorAll("a")].map((a) => decodeURIComponent(a.hash.slice(1))));
        const resolved = (navs[0] ?? []).every((id) => document.querySelectorAll(`[id="${CSS.escape(id)}"]`).length === 1);
        return { headings, navs, resolved };
      });
      const visible = await all.page.getByRole("navigation", TOC).count();
      if (got.headings.length === 0) {
        expect(got.navs.length === 0 && visible === 0, `outline on an essay without headings: ${got.navs.length}`);
      } else {
        expect(got.navs.length === 2 && visible === 1, `navs ${got.navs.length}, exposed ${visible}`);
        for (const ids of got.navs) expect(JSON.stringify(ids) === JSON.stringify(got.headings), `links ${ids.length} vs headings ${got.headings.length}`);
        expect(got.resolved, "a link does not resolve to exactly one element");
      }
      counts.push({ path: essay.path, items: got.headings.length });
      return { headings: got.headings.length, links: got.navs[0]?.length ?? 0, exposedNavs: visible };
    });
  }
  await all.step("ids are the same after a reload", async () => {
    const ids = () => all.page.evaluate(() => [...document.querySelectorAll(".essay-body :is(h2, h3)")].map((h) => h.id));
    await all.page.goto(LONG);
    const first = await ids();
    await all.page.reload();
    const second = await ids();
    expect(JSON.stringify(first) === JSON.stringify(second), "ids changed");
    return { path: LONG, ids: first.length, sample: first.slice(0, 3) };
  });
} finally {
  await all.done();
}

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [
    { width: 1165, height: 900 },
    { width: 1440, height: 900 },
  ]) {
    const tag = `${viewport.width}-${colorScheme}`;
    const run = await open(`essay-toc-${tag}`, { viewport, colorScheme });
    const { page, step, capture } = run;
    try {
      await step(`rail sits right of the body, sticky, the fold hidden (${tag})`, async () => {
        await goReady(page, LONG);
        const rail = page.getByRole("navigation", TOC);
        expect((await rail.count()) === 1, "one 目錄 navigation exposed");
        expect(!(await page.locator(".essay-toc-fold").isVisible()), "fold visible on desktop");
        const box = await page.evaluate(() => {
          const r = document.querySelector(".essay-toc-rail").getBoundingClientRect();
          const body = document.querySelector(".essay-body").getBoundingClientRect();
          const head = document.querySelector(".essay-head").getBoundingClientRect();
          return { railLeft: Math.round(r.left), railRight: Math.round(r.right), railTop: Math.round(r.top), bodyLeft: Math.round(body.left), bodyRight: Math.round(body.right), headLeft: Math.round(head.left), vw: innerWidth };
        });
        expect(box.railLeft >= box.bodyRight + 24 && box.railRight <= box.vw, `rail ${box.railLeft}-${box.railRight}, body right ${box.bodyRight}, vw ${box.vw}`);
        expect((await overflowX(page)) === 0, "horizontal overflow");
        return { ...box, linkContrast: await contrast(page, ".essay-toc-rail a:not([aria-current])") };
      });
      await capture(`01-rail-top-${tag}`);

      const target = await page.getByRole("navigation", TOC).getByRole("link").nth(6);
      const targetId = decodeURIComponent((await target.getAttribute("href")).slice(1));
      await step(`click the 7th outline link: smooth scroll lands its heading below the header, hash updated, link marked current (${tag})`, async () => {
        const before = await page.evaluate(() => Math.round(scrollY));
        await target.click();
        const midway = await page.evaluate(() => Math.round(scrollY));
        await settle(page);
        const state = await headingState(page, targetId);
        expectLanded(state);
        const current = await target.getAttribute("aria-current");
        expect(current === "location", `aria-current ${current}`);
        const railTop = await page.evaluate(() => Math.round(document.querySelector(".essay-toc-rail").getBoundingClientRect().top));
        expect(railTop >= state.headerBottom && railTop <= 120, `rail not sticky: top ${railTop}`);
        return { ...state, scrollBefore: before, scrollRightAfterClick: midway, railTop, currentContrast: await contrast(page, '.essay-toc-rail a[aria-current="location"]') };
      });
      await capture(`02-after-click-${tag}`);

      await step(`scroll with the wheel: the marked link follows the heading last passed (${tag})`, async () => {
        const seen = [];
        await page.mouse.move(300, 500);
        for (let i = 0; i < 6; i += 1) {
          await page.mouse.wheel(0, i < 3 ? 900 : -500);
          await settle(page);
          const got = await expectedCurrent(page);
          expect(got.marked.length === (got.expected ? 1 : 0) && (got.marked[0] ?? null) === got.expected, `scrollY ${got.scrollY}: marked ${got.marked} expected ${got.expected}`);
          seen.push(`${got.scrollY}:${got.expected}`);
        }
        return { seen };
      });
      await capture(`03-after-wheel-${tag}`);

      await step(`keyboard: Tab to an outline link and press Enter; focus moves to the heading (${tag})`, async () => {
        await goReady(page, LONG);
        await page.getByRole("navigation", TOC).getByRole("link").first().focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        const focused = await page.evaluate(() => decodeURIComponent(document.activeElement.hash?.slice(1) ?? ""));
        await page.keyboard.press("Enter");
        await settle(page);
        const state = await headingState(page, focused);
        expectLanded(state);
        expect(state.focused, "heading not focused");
        return state;
      });
    } finally {
      await run.done();
    }
  }
}

const short = await open("essay-toc-1165x600-dark", { viewport: { width: 1165, height: 600 }, colorScheme: "dark" });
try {
  await short.step("a rail taller than the window scrolls inside itself and keeps the current link in view", async () => {
    await goReady(short.page, MANY);
    const links = short.page.getByRole("navigation", TOC).getByRole("link");
    const n = await links.count();
    const sizes = await short.page.evaluate(() => {
      const r = document.querySelector(".essay-toc-rail");
      return { scrollHeight: r.scrollHeight, clientHeight: r.clientHeight };
    });
    expect(sizes.scrollHeight > sizes.clientHeight, `rail fits: ${JSON.stringify(sizes)}`);
    await short.page.mouse.move(1000, 400);
    await short.page.mouse.wheel(0, 400);
    await short.page.waitForTimeout(300);
    const railScrolled = await short.page.evaluate(() => document.querySelector(".essay-toc-rail").scrollTop);
    const last = links.nth(n - 1);
    const id = decodeURIComponent((await last.getAttribute("href")).slice(1));
    await last.click();
    await settle(short.page);
    const state = await headingState(short.page, id);
    expectLanded(state);
    const inView = await short.page.evaluate(() => {
      const rail = document.querySelector(".essay-toc-rail").getBoundingClientRect();
      const a = document.querySelector('.essay-toc-rail a[aria-current="location"]').getBoundingClientRect();
      return a.top >= rail.top - 1 && a.bottom <= rail.bottom + 1;
    });
    expect(inView, "current link scrolled out of the rail");
    return { links: n, ...sizes, railScrolledByWheel: railScrolled, landed: state.headingTop, currentInRail: inView };
  });
  await short.capture("rail-scrolls-1165x600-dark");
} finally {
  await short.done();
}

const deep = await open("essay-toc-deeplink", { viewport: { width: 1165, height: 900 }, colorScheme: "light" });
try {
  for (const [path, nth] of [
    [LONG, 9],
    ["/writing/agile-is-not-agile/", 4],
  ]) {
    await deep.step(`open ${path}#<id of heading ${nth + 1}> directly: the page lands on that heading`, async () => {
      await deep.page.goto(path);
      const id = await deep.page.evaluate((i) => document.querySelectorAll(".essay-body :is(h2, h3)")[i].id, nth);
      await deep.page.goto("/substack/");
      await deep.page.goto(`${path}#${encodeURIComponent(id)}`);
      await deep.page.waitForLoadState("load");
      await settle(deep.page);
      const state = await headingState(deep.page, id);
      expectLanded(state);
      return state;
    });
  }
  await deep.capture("deeplink-landed-1165-light");
} finally {
  await deep.done();
}

const still = await open("essay-toc-reduced-motion", { viewport: { width: 1165, height: 900 }, colorScheme: "dark" });
try {
  await still.page.emulateMedia({ reducedMotion: "reduce" });
  await still.step("setup: prefers-reduced-motion reduce; clicking an outline link jumps at once, no Lenis", async () => {
    await goReady(still.page, LONG);
    const link = still.page.getByRole("navigation", TOC).getByRole("link").nth(10);
    const id = decodeURIComponent((await link.getAttribute("href")).slice(1));
    await link.click();
    const atOnce = await headingState(still.page, id);
    expectLanded(atOnce);
    return { ...atOnce, lenis: await still.page.evaluate(() => Boolean(window.__lenis)) };
  });
} finally {
  await still.done();
}

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    const tag = `${viewport.width}-${colorScheme}`;
    const run = await open(`essay-toc-${tag}`, { viewport, colorScheme });
    const { page, step, capture } = run;
    try {
      await step(`the outline is a closed 目錄 fold above the body, no rail, no overflow (${tag})`, async () => {
        await goReady(page, LONG);
        expect(!(await page.locator(".essay-toc-rail").isVisible()), "rail visible on a narrow screen");
        const fold = page.locator(".essay-toc-fold");
        expect(await fold.isVisible(), "fold hidden");
        const placed = await page.evaluate(() => {
          const f = document.querySelector(".essay-toc-fold").getBoundingClientRect();
          const b = document.querySelector(".essay-body").getBoundingClientRect();
          return { foldBottom: Math.round(f.bottom), bodyTop: Math.round(b.top), open: document.querySelector(".essay-toc-fold").open };
        });
        expect(placed.foldBottom <= placed.bodyTop && !placed.open, JSON.stringify(placed));
        expect((await overflowX(page)) === 0, "horizontal overflow");
        return placed;
      });
      await page.locator(".essay-toc-fold").scrollIntoViewIfNeeded();
      await capture(`01-fold-closed-${tag}`);
      await step(`click 目錄: the fold opens and lists every heading (${tag})`, async () => {
        await page.locator(".essay-toc-fold > summary").click();
        const links = page.getByRole("navigation", TOC).getByRole("link");
        const n = await links.count();
        expect(n === 16, `links ${n}`);
        expect((await overflowX(page)) === 0, "horizontal overflow when open");
        return { open: await page.evaluate(() => document.querySelector(".essay-toc-fold").open), links: n, linkContrast: await contrast(page, ".essay-toc-fold a") };
      });
      await page.waitForTimeout(400);
      await capture(`02-fold-open-${tag}`);
      await step(`click an outline link: the fold closes and the heading lands below the header (${tag})`, async () => {
        const link = page.getByRole("navigation", TOC).getByRole("link").nth(5);
        const id = decodeURIComponent((await link.getAttribute("href")).slice(1));
        await link.click();
        await settle(page);
        const state = await headingState(page, id);
        expectLanded(state);
        const open = await page.evaluate(() => document.querySelector(".essay-toc-fold").open);
        expect(!open, "fold still open");
        return { ...state, foldOpen: open };
      });
      await capture(`03-after-jump-${tag}`);
      await step(`an essay without headings has no outline (${tag})`, async () => {
        await page.goto(NO_HEADINGS);
        const navs = await page.locator('nav[aria-label="目錄"], .essay-toc-fold').count();
        expect(navs === 0, `outline parts ${navs}`);
        expect((await overflowX(page)) === 0, "horizontal overflow");
        return { path: NO_HEADINGS, outlineParts: navs };
      });
    } finally {
      await run.done();
    }
  }
}

const bare = await open("essay-toc-no-headings-1440-light", { viewport: { width: 1440, height: 900 }, colorScheme: "light" });
try {
  await bare.step("same-afternoon at 1440: no outline, single column as before", async () => {
    await bare.page.goto(NO_HEADINGS);
    const got = await bare.page.evaluate(() => ({
      outlineParts: document.querySelectorAll('nav[aria-label="目錄"], .essay-toc-fold').length,
      display: getComputedStyle(document.querySelector("article.essay")).display,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(got.outlineParts === 0 && got.display === "block" && got.overflow === 0, JSON.stringify(got));
    return got;
  });
  await bare.capture("no-headings-1440-light");
} finally {
  await bare.done();
}

console.log(JSON.stringify(counts));
