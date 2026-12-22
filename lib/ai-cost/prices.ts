import raw from "@/content/ai-cost/prices.json";

export const VENDORS = ["openai", "anthropic"] as const;
const CURRENCIES = ["TWD", "USD"] as const;

export type Vendor = (typeof VENDORS)[number];
export type Currency = (typeof CURRENCIES)[number];
export type Money = { amount: number; currency: Currency };
type Sourced = { source: string; checkedAt: string };
export type Fx = Sourced & { usdTwd: number };
export type Plan = Sourced & { id: string; vendor: Vendor; name: string; price: Money; apiCredit: Money | null; note: string | null };
export type ApiModel = Sourced & {
  id: string;
  vendor: Vendor;
  name: string;
  inputPerMTok: number;
  outputPerMTok: number;
  cacheReadPerMTok: number;
};
export type Prices = { fx: Fx; plans: Plan[]; models: ApiModel[] };

export class PriceDataError extends Error {
  override name = "PriceDataError";
}

type Row = { readonly [key: string]: unknown };

function fail(at: string, problem: string): never {
  throw new PriceDataError(`content/ai-cost/prices.json ${at}: ${problem}`);
}

function row(value: unknown, at: string): Row {
  if (typeof value !== "object" || value === null || Array.isArray(value)) fail(at, "must be an object");
  return value as Row;
}

function list(value: unknown, at: string): unknown[] {
  if (!Array.isArray(value) || value.length === 0) fail(at, "must be a non-empty array");
  return value;
}

function text(r: Row, key: string, at: string): string {
  const value = r[key];
  if (typeof value !== "string" || value.trim() === "") fail(`${at}.${key}`, "must be a non-empty string");
  return value;
}

function number(r: Row, key: string, at: string, min: "positive" | "nonNegative"): number {
  const value = r[key];
  const ok = typeof value === "number" && Number.isFinite(value) && (min === "positive" ? value > 0 : value >= 0);
  if (!ok) fail(`${at}.${key}`, `must be a ${min === "positive" ? "positive" : "non-negative"} number`);
  return value;
}

function oneOf<T extends string>(r: Row, key: string, options: readonly T[], at: string): T {
  const found = options.find((option) => option === r[key]);
  if (found === undefined) fail(`${at}.${key}`, `must be one of ${options.join(", ")}`);
  return found;
}

function sourced(r: Row, at: string): Sourced {
  const source = text(r, "source", at);
  if (!source.startsWith("https://")) fail(`${at}.source`, "must be an https URL");
  const checkedAt = text(r, "checkedAt", at);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedAt) || Number.isNaN(Date.parse(checkedAt))) fail(`${at}.checkedAt`, "must be a YYYY-MM-DD date");
  return { source, checkedAt };
}

function money(value: unknown, at: string): Money {
  const r = row(value, at);
  return { amount: number(r, "amount", at, "nonNegative"), currency: oneOf(r, "currency", CURRENCIES, at) };
}

function parsePlan(value: unknown, at: string): Plan {
  const r = row(value, at);
  const note = r.note === null ? null : text(r, "note", at);
  return {
    id: text(r, "id", at),
    vendor: oneOf(r, "vendor", VENDORS, at),
    name: text(r, "name", at),
    price: money(r.price, `${at}.price`),
    apiCredit: r.apiCredit === null ? null : money(r.apiCredit, `${at}.apiCredit`),
    note,
    ...sourced(r, at),
  };
}

function parseModel(value: unknown, at: string): ApiModel {
  const r = row(value, at);
  return {
    id: text(r, "id", at),
    vendor: oneOf(r, "vendor", VENDORS, at),
    name: text(r, "name", at),
    inputPerMTok: number(r, "inputPerMTok", at, "positive"),
    outputPerMTok: number(r, "outputPerMTok", at, "positive"),
    cacheReadPerMTok: number(r, "cacheReadPerMTok", at, "positive"),
    ...sourced(r, at),
  };
}

function uniqueIds<T extends { id: string }>(items: T[], at: string): T[] {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) fail(at, `duplicate id ${item.id}`);
    seen.add(item.id);
  }
  return items;
}

export function parsePrices(value: unknown): Prices {
  const r = row(value, "root");
  const fx = row(r.fx, "fx");
  return {
    fx: { usdTwd: number(fx, "usdTwd", "fx", "positive"), ...sourced(fx, "fx") },
    plans: uniqueIds(list(r.plans, "plans").map((p, i) => parsePlan(p, `plans[${i}]`)), "plans"),
    models: uniqueIds(list(r.models, "models").map((m, i) => parseModel(m, `models[${i}]`)), "models"),
  };
}

export const prices = parsePrices(raw);

export const latestCheck = (data: Prices) =>
  [...data.plans, ...data.models].reduce((latest, { checkedAt }) => (checkedAt > latest ? checkedAt : latest), data.fx.checkedAt);

export const pricesUpdatedAt = latestCheck(prices);

export function findModel(data: Prices, id: string): ApiModel {
  return data.models.find((m) => m.id === id) ?? fail("models", `no model ${id}`);
}

export function findPlan(data: Prices, id: string): Plan {
  return data.plans.find((p) => p.id === id) ?? fail("plans", `no plan ${id}`);
}
