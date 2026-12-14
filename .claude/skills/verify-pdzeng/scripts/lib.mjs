import { mkdirSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";

const { PDZ_URL, PDZ_EVIDENCE, PDZ_PW } = process.env;
if (!PDZ_URL || !PDZ_EVIDENCE || !PDZ_PW) throw new Error("run journeys via `pdz journey <file>`");
const { chromium } = await import(join(PDZ_PW, "index.mjs"));

export const URL = PDZ_URL;
export const ANALYTICS = /^https?:\/\/([^/]+\.)?(googletagmanager\.com|google-analytics\.com|cloudflareinsights\.com)\//;

export async function open(feature, { viewport = { width: 1280, height: 900 }, skipIntro = true, colorScheme = "dark", liveAnalytics = false } = {}) {
  const dir = join(PDZ_EVIDENCE, feature);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport, colorScheme, baseURL: URL });
  if (skipIntro) await context.addInitScript(() => localStorage.setItem("pdzeng:terminal-intro", "1"));
  const analyticsRequested = [];
  const analyticsStubbed = [];
  context.on("request", (request) => ANALYTICS.test(request.url()) && analyticsRequested.push(request.url()));
  if (!liveAnalytics) {
    await context.route(ANALYTICS, (route) => {
      analyticsStubbed.push(route.request().url());
      return route.request().resourceType() === "script"
        ? route.fulfill({ status: 200, contentType: "text/javascript", body: "" })
        : route.fulfill({ status: 204, body: "" });
    });
  }
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const log = join(dir, "steps.log");
  let n = 0;
  const step = async (label, fn) => {
    n += 1;
    const tag = String(n).padStart(2, "0");
    try {
      const out = await fn();
      appendFileSync(log, `PASS ${tag} ${label}${out !== undefined ? ` :: ${JSON.stringify(out)}` : ""}\n`);
      return out;
    } catch (e) {
      appendFileSync(log, `FAIL ${tag} ${label} :: ${e.message.split("\n")[0]}\n`);
      await page.screenshot({ path: join(dir, `${tag}-FAIL.png`), fullPage: false }).catch(() => {});
      throw e;
    }
  };
  const capture = async (name, locator = page.locator("body")) => {
    await page.screenshot({ path: join(dir, `${name}.png`) });
    writeFileSync(join(dir, `${name}.aria.txt`), await locator.ariaSnapshot());
  };
  const done = async () => {
    writeFileSync(join(dir, "console-errors.txt"), errors.join("\n"));
    await browser.close();
    const summary = `analytics ${liveAnalytics ? "live" : "stubbed"}: requested ${analyticsRequested.length}, stubbed ${analyticsStubbed.length}, sent ${analyticsRequested.length - analyticsStubbed.length}`;
    writeFileSync(join(dir, "analytics.txt"), [summary, ...analyticsRequested].join("\n") + "\n");
    console.log(summary);
    console.log(`evidence: ${dir}`);
  };
  return { browser, context, page, step, capture, done, dir, errors, analyticsStubbed };
}

export function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}
