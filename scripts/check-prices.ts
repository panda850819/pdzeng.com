import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { parsePrices, type ApiModel, type Money, type Prices } from "../lib/ai-cost/prices";

const ROOT = join(import.meta.dir, "..");
const PDZ = join(ROOT, ".claude", "skills", "verify-pdzeng", "scripts", "pdz");
const USER_AGENT = "pdzeng.com price check";
const FETCH_TIMEOUT_MS = 20_000;
const PAGE_TIMEOUT_MS = 30_000;
const LOCAL_PRICES_TIMEOUT_MS = 20_000;
const FX_URL = "https://open.er-api.com/v6/latest/USD";
const FX_TOLERANCE = 0.015;
const CLAUDE_PAGE = "https://claude.com/pricing";

export class SourceError extends Error {
  override name = "SourceError";
  readonly expected: string;
  readonly actual: string;

  constructor(expected: string, actual: string) {
    super(`expected ${expected}, got ${actual}`);
    this.expected = expected;
    this.actual = actual;
  }
}

type Group = "price" | "apiCredit" | "rates";
type Values = Readonly<Record<string, string>>;
type RateTable = { heading: string; input: readonly string[]; output: readonly string[]; cacheRead: readonly string[] };
type Source = { group: Group; url: string; table?: RateTable; ids: Readonly<Record<string, string | null>> };

export const SOURCES = {
  "chatgpt-plans": {
    group: "price",
    url: "https://chatgpt.com/backend-anon/checkout_pricing_config/configs/TW",
    ids: { free: "chatgpt-free", go: "chatgpt-go", plus: "chatgpt-plus", prolite: "chatgpt-pro-100", pro: "chatgpt-pro-200", promax: "chatgpt-pro-500" },
  },
  "chatgpt-credits": {
    group: "apiCredit",
    url: "https://chatgpt.com/pricing/",
    ids: { "Pro 100": "chatgpt-pro-100", "Pro 200": "chatgpt-pro-200", "Pro 500": "chatgpt-pro-500" },
  },
  "claude-plans": {
    group: "price",
    url: CLAUDE_PAGE,
    ids: { free: "claude-free", pro_monthly: "claude-pro", max_5x_monthly: "claude-max", max_20x_monthly: "claude-ultra" },
  },
  "claude-credits": {
    group: "apiCredit",
    url: CLAUDE_PAGE,
    ids: { max_api_credits: "claude-max", ultra_api_credits: "claude-ultra" },
  },
  "claude-api": {
    group: "rates",
    url: "https://platform.claude.com/docs/en/about-claude/pricing.md",
    table: { heading: "## Model pricing", input: ["Base input tokens"], output: ["Output tokens"], cacheRead: ["Cache hits and refreshes"] },
    ids: {
      "Claude Fable 5.2": "claude-fable-5-2",
      "Claude Opus 5.6": "claude-opus-5-6",
      "Claude Sonnet 5.6": "claude-sonnet-5-6",
      "Claude Haiku 5.5 (for prompts up to 100,000 tokens)": "claude-haiku-5-5",
      "Claude Haiku 5.5 (for prompts over 100,000 tokens)": null,
      "Claude Mythos 5.2": null, "Claude Fable 5.1": null, "Claude Mythos 5.1": null, "Claude Fable 5": null, "Claude Mythos 5": null,
      "Claude Opus 5.5": null, "Claude Opus 5": null, "Claude Opus 4.8": null, "Claude Opus 4.7": null, "Claude Opus 4.6": null,
      "Claude Opus 4.5": null, "Claude Opus 4.1": null, "Claude Opus 4": null,
      "Claude Sonnet 5.5": null, "Claude Sonnet 5": null, "Claude Sonnet 4.6": null, "Claude Sonnet 4.5": null, "Claude Sonnet 4": null,
      "Claude Haiku 4.5": null,
    },
  },
  "openai-api": {
    group: "rates",
    url: "https://developers.openai.com/api/docs/pricing.md",
    table: {
      heading: "### Standard pricing data",
      input: ["Short context input", "Input"],
      output: ["Short context output", "Output"],
      cacheRead: ["Short context cached input", "Cached input"],
    },
    ids: {
      "gpt-6.3-astra": "gpt-6.3-astra",
      "gpt-6.2-sol": "gpt-6.2-sol",
      "gpt-6.1-terra": "gpt-6.1-terra",
      "gpt-6-luna": "gpt-6-luna",
      "gpt-6.2-astra": null, "gpt-6-astra": null, "gpt-6.1-sol": null, "gpt-6-sol": null,
      "gpt-5.6-sol": null, "gpt-5.6-terra": null, "gpt-5.6-luna": null,
      "gpt-5.5 (<272K context length)": null, "gpt-5.5-pro (<272K context length)": null,
      "gpt-5.4 (<272K context length)": null, "gpt-5.4-pro (<272K context length)": null,
      "gpt-5.4-mini": null, "gpt-5.4-nano": null, "gpt-5.2": null, "gpt-5.2-pro": null, "gpt-5.1": null,
      "gpt-4.1": null, "gpt-4.1-mini": null, "gpt-4o": null, "gpt-4o-mini": null,
    },
  },
} as const satisfies Record<string, Source>;

type SourceId = keyof typeof SOURCES;
type Reading = Map<string, Values>;
type Readings = { [S in SourceId]: Reading | SourceError } & { fx: number | SourceError };
type ClaudePage = { prices: Record<string, string>; taxNote: string; flightScripts: string[] };
type Finding = { id: string; expected: string; actual: string };
type Report = { ok: boolean; rows: number; failures: Finding[]; info: string[]; fx: { live: number; offPercent: number } | null };

const LOCATIONS = new Map<string, { source: SourceId; key: string }>(
  Object.entries(SOURCES).flatMap(([source, { group, ids }]) =>
    Object.entries(ids).flatMap(([key, id]) => (id === null ? [] : [[`${id}.${group}`, { source: source as SourceId, key }] as const])),
  ),
);

const NO_CREDIT = "none";
const showMoney = (money: Money | null) => (money ? `${money.amount} ${money.currency}` : NO_CREDIT);
const rateValues = (m: ApiModel): Values => ({
  inputPerMTok: String(m.inputPerMTok),
  outputPerMTok: String(m.outputPerMTok),
  cacheReadPerMTok: String(m.cacheReadPerMTok),
});
const amount = (digits: string) => Number(digits.replaceAll(",", ""));

const isHtml = (body: string) => /^\s*(<!doctype html|<html)/i.test(body);

function json(body: string, what: string): Record<string, unknown> {
  if (isHtml(body)) throw new SourceError(what, "an HTML page (a bot challenge?)");
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    throw new SourceError(what, `unparseable text ${JSON.stringify(body.slice(0, 60))}`);
  }
  return record(value);
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function parseChatgptPlans(body: string): Reading {
  const data = json(body, "the ChatGPT pricing JSON");
  const config = record(data.currency_config);
  if (data.country_code !== "TW" || config.symbol_code !== "TWD") {
    throw new SourceError("country_code TW priced in TWD", `${data.country_code} priced in ${config.symbol_code}`);
  }
  const plans: Reading = new Map();
  for (const [key, value] of Object.entries(config)) {
    const month = record(record(value).month);
    if (typeof month.amount === "number" && month.tax === "inclusive") plans.set(key, { price: `${month.amount} TWD` });
  }
  return plans;
}

export function parseChatgptCredits(html: string): Reading {
  const credits: Reading = new Map();
  for (const [, digits, tier] of html.matchAll(/NT\$([\d,]+) with (Pro \d+)/g)) credits.set(tier, { apiCredit: `${amount(digits)} TWD` });
  if (credits.size === 0) {
    throw new SourceError('"NT$<amount> with Pro <tier>" on the ChatGPT pricing page', "no such text (a bot challenge, a non-Taiwan IP, or new copy)");
  }
  return credits;
}

export function parseClaudePlans({ prices, taxNote }: ClaudePage): Reading {
  if (taxNote === "") {
    throw new SourceError("the tax-included note that claude.com shows once NT$ prices load", "no note, so the page kept its USD prices (not a Taiwan IP?)");
  }
  const plans: Reading = new Map();
  for (const [key, text] of Object.entries(prices)) {
    if (text === "") continue;
    const nt = /^NT\$([\d,]+)$/.exec(text);
    if (!nt) throw new SourceError(`an NT$ price for ${key}`, JSON.stringify(text));
    plans.set(key, { price: `${amount(nt[1])} TWD` });
  }
  return plans;
}

function flightChunk(script: string): string {
  const call = /^\s*self\.__next_f\.push\(([\s\S]*)\)\s*;?\s*$/.exec(script);
  if (!call) return "";
  try {
    const [, chunk] = JSON.parse(call[1]);
    return typeof chunk === "string" ? chunk : "";
  } catch {
    return "";
  }
}

export function parseClaudeCredits(flightScripts: string[]): Reading {
  const flight = flightScripts.map(flightChunk).join("");
  const credits: Reading = new Map();
  for (const [, key, usd] of flight.matchAll(/"(\w+_api_credits)":\{"amount":(\d+(?:\.\d+)?)/g)) credits.set(key, { apiCredit: `${Number(usd)} USD` });
  if (credits.size === 0) throw new SourceError("*_api_credits amounts in the claude.com page data", "none");
  return credits;
}

export function parseRateTables(md: string, table: RateTable): Reading {
  if (isHtml(md)) throw new SourceError(`markdown with "${table.heading}"`, "an HTML page (a bot challenge?)");
  const lines = md.split("\n");
  const start = lines.findIndex((line) => line.trim() === table.heading);
  if (start < 0) throw new SourceError(`a "${table.heading}" heading`, "none");
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,6}\s/.test(line));
  const rows: Reading = new Map();
  let header: string[] | null = null;
  for (const line of end < 0 ? rest : rest.slice(0, end)) {
    if (!line.startsWith("|")) {
      header = null;
      continue;
    }
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (header === null) {
      header = cells;
      continue;
    }
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue;
    const at = (names: readonly string[]) => {
      const i = header!.findIndex((name) => names.includes(name));
      if (i < 0) throw new SourceError(`a ${names.join(" or ")} column under "${table.heading}"`, `columns ${header!.join(", ")}`);
      return cells[i];
    };
    const label = at(["Model"]).replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, "").trim();
    if (!rows.has(label)) rows.set(label, { inputPerMTok: usd(at(table.input)), outputPerMTok: usd(at(table.output)), cacheReadPerMTok: usd(at(table.cacheRead)) });
  }
  if (rows.size === 0) throw new SourceError(`a rate table under "${table.heading}"`, "none");
  return rows;
}

function usd(cell: string): string {
  const match = /^\$(\d+(?:\.\d+)?)(?:\s*\/\s*MTok)?$/.exec(cell.replace(/<sup>.*?<\/sup>/g, "").trim());
  return match ? String(Number(match[1])) : `unpriced (${cell})`;
}

export function parseFx(body: string): number {
  const data = json(body, "the exchange-rate JSON");
  const twd = record(data.rates).TWD;
  if (data.result !== "success" || data.base_code !== "USD" || typeof twd !== "number" || !(twd > 0)) {
    throw new SourceError("a successful USD-based rate with TWD", JSON.stringify({ result: data.result, base: data.base_code, TWD: twd }));
  }
  return twd;
}

function expectedRows(prices: Prices): [string, Group, Values][] {
  return [
    ...prices.plans.flatMap((p): [string, Group, Values][] => [
      [p.id, "price", { price: showMoney(p.price) }],
      [p.id, "apiCredit", { apiCredit: showMoney(p.apiCredit) }],
    ]),
    ...prices.models.map((m): [string, Group, Values] => [m.id, "rates", rateValues(m)]),
  ];
}

export function check(prices: Prices, readings: Readings): Report {
  const failures: Finding[] = [];
  const info: string[] = [];
  for (const [source, reading] of Object.entries(readings)) {
    if (reading instanceof SourceError) failures.push({ id: `source:${source}`, expected: reading.expected, actual: reading.actual });
  }
  for (const [id, group, want] of expectedRows(prices)) {
    const at = LOCATIONS.get(`${id}.${group}`);
    if (!at) {
      if (want.apiCredit !== NO_CREDIT) failures.push({ id: `${id}.${group}`, expected: Object.values(want).join(" / "), actual: "no source maps this row" });
      continue;
    }
    const reading = readings[at.source];
    if (reading instanceof SourceError) continue;
    const got = reading.get(at.key);
    if (!got) {
      failures.push({ id: `${id}.${group}`, expected: Object.values(want).join(" / "), actual: `missing from ${at.source} (${at.key})` });
      continue;
    }
    for (const [field, value] of Object.entries(want)) {
      if (got[field] !== value) failures.push({ id: group === "rates" ? `${id}.${field}` : `${id}.${group}`, expected: value, actual: got[field] ?? "missing" });
    }
  }
  for (const [source, { group, ids }] of Object.entries(SOURCES)) {
    const reading = readings[source as SourceId];
    if (group !== "rates" || reading instanceof SourceError) continue;
    for (const label of reading.keys()) if (!(label in ids)) info.push(`${source} lists "${label}", which prices.json does not`);
  }
  let fx: Report["fx"] = null;
  if (!(readings.fx instanceof SourceError)) {
    const offPercent = (Math.abs(readings.fx - prices.fx.usdTwd) / prices.fx.usdTwd) * 100;
    fx = { live: readings.fx, offPercent };
    if (offPercent > FX_TOLERANCE * 100) {
      failures.push({ id: "fx.usdTwd", expected: `${prices.fx.usdTwd} within ${FX_TOLERANCE * 100}%`, actual: `${readings.fx} (${offPercent.toFixed(1)}% off)` });
    }
  }
  return { ok: failures.length === 0, rows: prices.plans.length + prices.models.length + 1, failures, info, fx };
}

function asSourceError(error: unknown): SourceError {
  if (error instanceof SourceError) return error;
  return new SourceError("a response", error instanceof Error ? error.message.split("\n")[0] : String(error));
}

async function settle<T>(work: Promise<T>): Promise<T | SourceError> {
  try {
    return await work;
  } catch (error) {
    return asSourceError(error);
  }
}

function attempt<T>(work: () => T): T | SourceError {
  try {
    return work();
  } catch (error) {
    return asSourceError(error);
  }
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new SourceError(`HTTP 200 from ${url}`, `HTTP ${response.status}`);
  return response.text();
}

const taxNoteShown = () => [...document.querySelectorAll("[data-tax-included-note]")].some((note) => (note.textContent ?? "").trim() !== "");

const readClaudeDom = (keys: string[]): ClaudePage => ({
  prices: Object.fromEntries(keys.map((key) => [key, document.querySelector(`[data-plan="${key}"]`)?.textContent?.trim() ?? ""])),
  taxNote: [...document.querySelectorAll("[data-tax-included-note]")].map((note) => (note.textContent ?? "").trim()).find((text) => text !== "") ?? "",
  flightScripts: [...document.scripts].map((script) => script.textContent ?? "").filter((text) => text.includes("self.__next_f.push(")),
});

async function loadClaudePage(): Promise<ClaudePage> {
  const pdz = Bun.spawnSync(["bash", PDZ, "playwright"], { stdout: "pipe", stderr: "pipe" });
  if (pdz.exitCode !== 0) throw new SourceError("playwright-core from `pdz playwright`", pdz.stderr.toString().trim());
  const { chromium } = await import(join(pdz.stdout.toString().trim(), "index.mjs"));
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(CLAUDE_PAGE, { waitUntil: "domcontentloaded", timeout: PAGE_TIMEOUT_MS });
    await page.waitForFunction(taxNoteShown, undefined, { timeout: LOCAL_PRICES_TIMEOUT_MS }).catch(() => undefined);
    return await page.evaluate(readClaudeDom, Object.keys(SOURCES["claude-plans"].ids));
  } finally {
    await browser.close();
  }
}

async function readAll(): Promise<Readings> {
  const text = (source: SourceId) => fetchText(SOURCES[source].url);
  const [chatgptPlans, chatgptCredits, claudeApi, openaiApi, fx, claudePage] = await Promise.all([
    settle(text("chatgpt-plans").then(parseChatgptPlans)),
    settle(text("chatgpt-credits").then(parseChatgptCredits)),
    settle(text("claude-api").then((md) => parseRateTables(md, SOURCES["claude-api"].table))),
    settle(text("openai-api").then((md) => parseRateTables(md, SOURCES["openai-api"].table))),
    settle(fetchText(FX_URL).then(parseFx)),
    settle(loadClaudePage()),
  ]);
  const fromPage = (parse: (page: ClaudePage) => Reading) => (claudePage instanceof SourceError ? claudePage : attempt(() => parse(claudePage)));
  return {
    "chatgpt-plans": chatgptPlans,
    "chatgpt-credits": chatgptCredits,
    "claude-plans": fromPage(parseClaudePlans),
    "claude-credits": fromPage((page) => parseClaudeCredits(page.flightScripts)),
    "claude-api": claudeApi,
    "openai-api": openaiApi,
    fx,
  };
}

function render(report: Report, prices: Prices): string {
  const fx = report.fx ? `; fx ${report.fx.live} vs ${prices.fx.usdTwd} is ${report.fx.offPercent.toFixed(1)}% off` : "";
  const summary = report.ok ? `check-prices: all ${report.rows} rows match${fx}` : `check-prices: ${report.failures.length} problems in ${report.rows} rows${fx}`;
  return [
    ...report.failures.map((f) => `FAIL ${f.id} expected ${f.expected} actual ${f.actual}`),
    ...report.info.map((line) => `INFO ${line}`),
    summary,
  ].join("\n");
}

const USAGE = "usage: bun scripts/check-prices.ts [--prices <prices.json>] [--json]";

async function main(argv: string[]): Promise<number> {
  let values: { prices?: string; json?: boolean };
  try {
    ({ values } = parseArgs({ args: argv, options: { prices: { type: "string" }, json: { type: "boolean" } } }));
  } catch (error) {
    console.error(`${error instanceof Error ? error.message : error}\n${USAGE}`);
    return 2;
  }
  const file = values.prices ?? join(ROOT, "content", "ai-cost", "prices.json");
  let prices: Prices;
  try {
    prices = parsePrices(JSON.parse(readFileSync(file, "utf8")));
  } catch (error) {
    console.log(`FAIL prices.json expected a valid ${file} actual ${error instanceof Error ? error.message : error}`);
    return 1;
  }
  const report = check(prices, await readAll());
  console.log(values.json ? JSON.stringify(report, null, 2) : render(report, prices));
  return report.ok ? 0 : 1;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
