import { open, expect } from "../scripts/lib.mjs";

const RUNTIME = /GreenSock|ScrollTrigger|lenis-smooth/;
const htmlScripts = (html) => [...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map((m) => m[1]);

async function watchRuntime(page) {
  const seen = [];
  page.on("response", async (res) => {
    if (!/\/_next\/static\/chunks\/.+\.js$/.test(res.url())) return;
    const body = await res.text().catch(() => "");
    if (RUNTIME.test(body)) seen.push({ url: new URL(res.url()).pathname, at: Math.round(Date.now()) });
  });
  return seen;
}

const sigWidth = (page) => page.evaluate(() => Number(document.querySelector("#sig-foot")?.closest("svg")?.querySelector(".sig-reveal")?.getAttribute("width")));

{
  const { page, step, capture, done } = await open("motion", { skipIntro: false });
  const runtime = await watchRuntime(page);
  try {
    await step("first visit to /: terminal intro plays over the rendered home page, then leaves", async () => {
      const t0 = Date.now();
      await page.goto("/");
      const overlay = page.locator("[data-terminal-intro]");
      await overlay.waitFor({ state: "attached", timeout: 5000 });
      await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-terminal-intro]")).visibility === "visible");
      await page.waitForTimeout(400);
      await capture("01-intro-typing");
      await page.waitForFunction(() => document.querySelector(".ti-cmd")?.textContent === "whoami", null, { timeout: 4000 });
      await page.waitForTimeout(900);
      await capture("02-intro-signature");
      await overlay.waitFor({ state: "detached", timeout: 8000 });
      return { removedAfterMs: Date.now() - t0, stored: await page.evaluate(() => localStorage.getItem("pdzeng:terminal-intro")) };
    });
    await capture("03-home-after-intro");

    await step("the page's own HTML carries no GSAP/Lenis chunk; the runtime chunk arrives after load", async () => {
      const html = await (await page.request.get("/")).text();
      const initial = htmlScripts(html);
      expect(runtime.length > 0, "motion runtime chunk was never requested");
      expect(runtime.every((r) => !initial.includes(r.url)), `runtime chunk is in the initial HTML: ${JSON.stringify(runtime)}`);
      return { initialScripts: initial.length, runtimeChunks: [...new Set(runtime.map((r) => r.url))] };
    });
  } finally {
    await done();
  }
}

{
  const { page, step, capture, done } = await open("motion-scroll");
  try {
    await step("/about/: Lenis takes over scrolling (html.lenis, one instance)", async () => {
      await page.goto("/about/");
      await page.waitForFunction(() => document.documentElement.classList.contains("lenis") && !!window.__lenis, null, { timeout: 5000 });
      return { htmlClass: await page.evaluate(() => document.documentElement.className), scrollBehavior: await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) };
    });

    await step("footer signature starts hidden (clip width 0) while out of view", async () => {
      await page.waitForFunction(() => document.querySelector(".sig-reveal")?.getAttribute("width") === "0", null, { timeout: 5000 });
      return { width: await sigWidth(page) };
    });

    await step("one wheel notch glides over several frames (Lenis lerp 0.1), not a jump", async () => {
      await page.mouse.move(640, 450);
      const start = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, 600);
      const samples = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const out = [];
            const tick = () => {
              out.push(Math.round(window.scrollY));
              if (out.length < 40) requestAnimationFrame(tick);
              else resolve(out);
            };
            requestAnimationFrame(tick);
          }),
      );
      const distinct = new Set(samples).size;
      expect(samples.at(-1) > start, `did not scroll: ${samples.join(",")}`);
      expect(distinct >= 8, `scroll reached its target in ${distinct} steps: ${samples.join(",")}`);
      return { start, distinctPositions: distinct, first: samples.slice(0, 8), last: samples.at(-1) };
    });

    await step("scrolling to the footer draws the signature (clip width 0 -> 760)", async () => {
      await page.evaluate(() => window.__lenis.scrollTo(document.body.scrollHeight, { immediate: true }));
      await page.waitForTimeout(300);
      const mid = await sigWidth(page);
      await page.waitForFunction(() => document.querySelector(".sig-reveal")?.getAttribute("width") === "760", null, { timeout: 4000 });
      return { midway: mid, final: await sigWidth(page) };
    });
    await capture("01-footer-signature-drawn");

    await step("client navigation to /cv/ re-arms the reveal for the new page, still one Lenis", async () => {
      await page.evaluate(() => window.__lenis.scrollTo(0, { immediate: true }));
      await page.getByRole("navigation", { name: "主選單" }).getByRole("link", { name: "履歷" }).click();
      await page.waitForURL("**/cv/");
      await page.waitForFunction(() => document.querySelector(".sig-reveal")?.getAttribute("width") === "0", null, { timeout: 5000 });
      return { width: await sigWidth(page), lenis: await page.evaluate(() => document.documentElement.classList.contains("lenis")) };
    });
  } finally {
    await done();
  }
}

{
  const { page, step, done } = await open("motion-reduced");
  const runtime = await watchRuntime(page);
  try {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await step("prefers-reduced-motion: no runtime chunk, native scroll, signature drawn in full", async () => {
      await page.goto("/about/");
      await page.waitForLoadState("networkidle");
      const r = await page.evaluate(() => ({ lenis: !!window.__lenis, htmlClass: document.documentElement.className }));
      expect(!r.lenis && !/\blenis\b/.test(r.htmlClass), JSON.stringify(r));
      expect(runtime.length === 0, `runtime loaded: ${JSON.stringify(runtime)}`);
      expect((await sigWidth(page)) === 760, `signature width ${await sigWidth(page)}`);
      return { ...r, runtimeChunks: runtime.length, sigWidth: await sigWidth(page) };
    });
  } finally {
    await done();
  }
}
