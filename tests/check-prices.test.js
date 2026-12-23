import { describe, expect, test } from "bun:test";
import { parsePrices } from "../lib/ai-cost/prices";
import {
  SOURCES,
  SourceError,
  check,
  parseChatgptCredits,
  parseChatgptPlans,
  parseClaudeCredits,
  parseClaudePlans,
  parseFx,
  parseRateTables,
} from "../scripts/check-prices";

const CHALLENGE = `<!DOCTYPE html><html lang="en"><head><title>Just a moment...</title></head><body><div id="challenge-stage">Verifying you are human.</div></body></html>`;

const sourced = { source: "https://example.com/pricing", checkedAt: "2026-12-22" };
const prices = parsePrices({
  fx: { usdTwd: 33.2, ...sourced },
  plans: [
    { id: "claude-max", vendor: "anthropic", name: "Claude Max", price: { amount: 3200, currency: "TWD" }, apiCredit: { amount: 100, currency: "USD" }, note: null, ...sourced },
    { id: "chatgpt-plus", vendor: "openai", name: "ChatGPT Plus", price: { amount: 690, currency: "TWD" }, apiCredit: null, note: null, ...sourced },
  ],
  models: [{ id: "gpt-6.2-sol", vendor: "openai", name: "gpt-6.2-sol", inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, ...sourced }],
});

const OPENAI_MD = `# Pricing

### Standard pricing data

| Model | Short context input | Short context output | Short context cached input | Long context input |
| --- | --- | --- | --- | --- |
| gpt-6.2-sol | $2.00 | $10.00 | $0.10 | $4.00 |

| Model | Input | Output | Cached input |
| --- | --- | --- | --- |
| gpt-4o | $2.50 | $10.00 | $1.25 |
| gpt-6.4-nova | $3.00 | $15.00 | - |

### Fast pricing data

| Model | Short context input | Short context output | Short context cached input |
| --- | --- | --- | --- |
| gpt-6.2-sol | $4.00 | $20.00 | $0.20 |
`;

const live = (overrides = {}) => ({
  "chatgpt-plans": new Map([["plus", { price: "690 TWD" }]]),
  "chatgpt-credits": new Map(),
  "claude-plans": new Map([["max_5x_monthly", { price: "3200 TWD" }]]),
  "claude-credits": new Map([["max_api_credits", { apiCredit: "100 USD" }]]),
  "claude-api": new Map(),
  "openai-api": parseRateTables(OPENAI_MD, SOURCES["openai-api"].table),
  fx: 33.1,
  ...overrides,
});

describe("check-prices parsers", () => {
  test("every fetched source rejects a challenge page instead of reading zero rows", () => {
    expect(() => parseChatgptPlans(CHALLENGE)).toThrow(SourceError);
    expect(() => parseChatgptCredits(CHALLENGE)).toThrow(SourceError);
    expect(() => parseRateTables(CHALLENGE, SOURCES["claude-api"].table)).toThrow(SourceError);
    expect(() => parseRateTables(CHALLENGE, SOURCES["openai-api"].table)).toThrow(SourceError);
    expect(() => parseFx(CHALLENGE)).toThrow(SourceError);
    expect(() => parseClaudeCredits([CHALLENGE])).toThrow(SourceError);
  });

  test("ChatGPT plans must be Taiwan's TWD config, and only tax-inclusive monthly prices count", () => {
    const config = (country, currency) =>
      JSON.stringify({
        country_code: country,
        currency_config: { symbol_code: currency, plus: { month: { amount: 690.0, tax: "inclusive" } }, business: { month: { amount: 790.0, tax: "exclusive" } } },
      });
    expect(parseChatgptPlans(config("TW", "TWD"))).toEqual(new Map([["plus", { price: "690 TWD" }]]));
    expect(() => parseChatgptPlans(config("US", "USD"))).toThrow(SourceError);
  });

  test("Claude plans need the tax-included note and NT$ text; the USD fallback is a source error", () => {
    const page = (taxNote, max) => ({ prices: { max_5x_monthly: max, pro_monthly: "" }, taxNote, flightScripts: [] });
    expect(parseClaudePlans(page("Prices include 5% VAT", "NT$3,200"))).toEqual(new Map([["max_5x_monthly", { price: "3200 TWD" }]]));
    expect(() => parseClaudePlans(page("", "$100"))).toThrow(SourceError);
    expect(() => parseClaudePlans(page("Prices include 5% VAT", "$100"))).toThrow(SourceError);
  });

  test("Claude API credits come from the page's Next.js data scripts, in USD", () => {
    const push = (chunk) => `self.__next_f.push(${JSON.stringify([1, chunk])})`;
    const scripts = [push('24:["$","main",null,{"pricing":{"plans":{"max_5x_monthly":{"amount":100,"interval":"month"},'), push('"max_api_credits":{"amount":100,"interval":"month"},"ultra_api_credits":{"amount":200,"interval":"month"}}}}]')];
    expect(parseClaudeCredits(scripts)).toEqual(
      new Map([
        ["max_api_credits", { apiCredit: "100 USD" }],
        ["ultra_api_credits", { apiCredit: "200 USD" }],
      ]),
    );
  });

  test("rate tables read only the named section, every table in it, and drop link notes from labels", () => {
    const rows = parseRateTables(OPENAI_MD, SOURCES["openai-api"].table);
    expect(rows.get("gpt-6.2-sol")).toEqual({ inputPerMTok: "2", outputPerMTok: "10", cacheReadPerMTok: "0.1" });
    expect(rows.get("gpt-4o")).toEqual({ inputPerMTok: "2.5", outputPerMTok: "10", cacheReadPerMTok: "1.25" });
    expect(rows.get("gpt-6.4-nova").cacheReadPerMTok).toBe("unpriced (-)");
    const claude = parseRateTables(
      `## Model pricing\n\n| Model | Base input tokens | Cache hits and refreshes | Output tokens |\n| :-- | :-- | :-- | :-- |\n| Claude Mythos 5.2 ([limited availability](https://example.com)) | $8 / MTok | $0.20 / MTok<sup>1</sup> | $40 / MTok |\n`,
      SOURCES["claude-api"].table,
    );
    expect([...claude]).toEqual([["Claude Mythos 5.2", { inputPerMTok: "8", outputPerMTok: "40", cacheReadPerMTok: "0.2" }]]);
  });

  test("a renamed rate column is a source error", () => {
    expect(() => parseRateTables(OPENAI_MD.replace("Short context output", "Output tokens"), SOURCES["openai-api"].table)).toThrow(SourceError);
  });

  test("exchange rate must be a successful USD base with a TWD rate", () => {
    expect(parseFx(JSON.stringify({ result: "success", base_code: "USD", rates: { TWD: 33.103 } }))).toBe(33.103);
    expect(() => parseFx(JSON.stringify({ result: "error", "error-type": "quota-reached" }))).toThrow(SourceError);
  });
});

describe("check()", () => {
  test("matching sources pass; a new vendor model is info, not a failure, and a reviewed one stays quiet", () => {
    const report = check(prices, live());
    expect(report.failures).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.info).toEqual(['openai-api lists "gpt-6.4-nova", which prices.json does not']);
  });

  test("a plan in the wrong currency and a wrong API rate are both reported as id, expected, actual", () => {
    const tampered = parsePrices({
      ...structuredClone(prices),
      plans: prices.plans.map((p) => (p.id === "claude-max" ? { ...p, price: { amount: 100, currency: "USD" } } : p)),
      models: prices.models.map((m) => ({ ...m, outputPerMTok: 12 })),
    });
    expect(check(tampered, live()).failures).toEqual([
      { id: "claude-max.price", expected: "100 USD", actual: "3200 TWD" },
      { id: "gpt-6.2-sol.outputPerMTok", expected: "12", actual: "10" },
    ]);
  });

  test("a mapped row the source no longer lists fails as missing", () => {
    expect(check(prices, live({ "chatgpt-plans": new Map() })).failures).toEqual([
      { id: "chatgpt-plus.price", expected: "690 TWD", actual: "missing from chatgpt-plans (plus)" },
    ]);
  });

  test("a failed source is one failure, and its rows are not reported again", () => {
    const report = check(prices, live({ "claude-plans": new SourceError("an NT$ price for max_5x_monthly", '"$100"') }));
    expect(report.ok).toBe(false);
    expect(report.failures).toEqual([{ id: "source:claude-plans", expected: "an NT$ price for max_5x_monthly", actual: '"$100"' }]);
  });

  test("the exchange rate fails only beyond 1.5%", () => {
    expect(check(prices, live({ fx: 33.2 * 1.014 })).ok).toBe(true);
    expect(check(prices, live({ fx: 32.5 })).failures).toEqual([{ id: "fx.usdTwd", expected: "33.2 within 1.5%", actual: "32.5 (2.1% off)" }]);
  });
});
