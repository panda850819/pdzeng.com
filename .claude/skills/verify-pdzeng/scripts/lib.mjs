import { mkdirSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { homeProblem, pidGone, watchInstance } from "./health.mjs";

const { PDZ_URL, PDZ_EVIDENCE, PDZ_PW, PDZ_PID, PDZ_BUILD_ID } = process.env;
if (!PDZ_URL || !PDZ_EVIDENCE || !PDZ_PW || !PDZ_PID || !PDZ_BUILD_ID) throw new Error("run journeys via `pdz journey <file>`");
const { chromium } = await import(join(PDZ_PW, "index.mjs"));

export const URL = PDZ_URL;
export const FORCE_EXIT_AFTER_DOWN_MS = 5000;
export const FAILED_STEP_HEALTH_TIMEOUT_MS = 2000;
export const ANALYTICS = /^https?:\/\/([^/]+\.)?(googletagmanager\.com|google-analytics\.com|cloudflareinsights\.com)\//;

export async function open(feature, { viewport = { width: 1280, height: 900 }, skipIntro = true, colorScheme = "dark", liveAnalytics = false } = {}) {
  const dir = join(PDZ_EVIDENCE, feature);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const log = join(dir, "steps.log");
  const consoleLog = join(dir, "console-errors.txt");
  const errors = [];
  const writeConsoleLog = () => writeFileSync(consoleLog, errors.join("\n"));
  writeConsoleLog();
  process.on("exit", writeConsoleLog);
  let down = null;
  let downLogged = false;
  const logDown = (prefix) => {
    if (downLogged) return;
    downLogged = true;
    appendFileSync(log, `FAIL ${prefix} :: ${down}\n`);
  };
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
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const markDown = (reason) => {
    if (down) return;
    down = `instance down: ${reason}`;
    console.error(`FAIL ${down}; run \`pdz stop\` then \`pdz launch\``);
    writeConsoleLog();
    browser.close().catch(() => {});
    setTimeout(() => {
      logDown("--");
      process.exit(1);
    }, FORCE_EXIT_AFTER_DOWN_MS).unref();
  };
  const stopWatch = watchInstance({ pid: Number(PDZ_PID), url: URL, buildId: PDZ_BUILD_ID, onDown: markDown });
  let n = 0;
  const step = async (label, fn) => {
    n += 1;
    const tag = String(n).padStart(2, "0");
    const gone = pidGone(Number(PDZ_PID));
    if (gone) markDown(gone);
    try {
      if (down) throw new Error(down);
      const out = await fn();
      if (down) throw new Error(down);
      appendFileSync(log, `PASS ${tag} ${label}${out !== undefined ? ` :: ${JSON.stringify(out)}` : ""}\n`);
      return out;
    } catch (e) {
      if (!down) {
        const problem = pidGone(Number(PDZ_PID)) ?? (await homeProblem(URL, PDZ_BUILD_ID, FAILED_STEP_HEALTH_TIMEOUT_MS));
        if (problem) markDown(problem);
      }
      if (down) {
        logDown(`${tag} ${label}`);
        throw new Error(down);
      }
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
    stopWatch();
    writeConsoleLog();
    process.off("exit", writeConsoleLog);
    await browser.close().catch(() => {});
    if (down) {
      logDown("--");
      process.exitCode = 1;
    }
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
