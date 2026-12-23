import { describe, expect, test } from "bun:test";
import raw from "../content/ai-cost/prices.json";
import { PriceDataError, latestCheck, parsePrices, prices } from "../lib/ai-cost/prices";

const fixture = () => structuredClone(raw);

describe("prices.json parser", () => {
  test("the shipped file parses, with every row sourced and dated", () => {
    expect(prices.plans.length).toBeGreaterThan(0);
    expect(prices.models.length).toBeGreaterThan(0);
    for (const row of [prices.fx, ...prices.plans, ...prices.models]) {
      expect(row.source).toMatch(/^https:\/\//);
      expect(row.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("every subscription plan is priced in TWD, the currency the official pages show a visitor in Taiwan", () => {
    expect(prices.plans.filter((p) => p.price.currency !== "TWD").map((p) => `${p.id} ${p.price.amount} ${p.price.currency}`)).toEqual([]);
  });

  test("the update date is the latest checkedAt of any row", () => {
    const data = fixture();
    data.models[2].checkedAt = "2099-01-31";
    expect(latestCheck(parsePrices(data))).toBe("2099-01-31");
  });

  test("rejects a model row with no source", () => {
    const data = fixture();
    delete data.models[0].source;
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("rejects a plan row with no checkedAt", () => {
    const data = fixture();
    delete data.plans[1].checkedAt;
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("rejects a negative model rate", () => {
    const data = fixture();
    data.models[1].outputPerMTok = -10;
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("rejects a zero model rate", () => {
    const data = fixture();
    data.models[1].cacheReadPerMTok = 0;
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("rejects an unknown currency", () => {
    const data = fixture();
    data.plans[2].price.currency = "JPY";
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("rejects a duplicate id", () => {
    const data = fixture();
    data.models[1].id = data.models[0].id;
    expect(() => parsePrices(data)).toThrow(PriceDataError);
  });

  test("keeps a free plan at 0 and a missing credit as null", () => {
    const free = parsePrices(fixture()).plans.find((p) => p.price.amount === 0);
    expect(free.apiCredit).toBeNull();
  });
});
