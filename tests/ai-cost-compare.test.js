import { describe, expect, test } from "bun:test";
import raw from "../content/ai-cost/prices.json";
import { compare } from "../lib/ai-cost/compare";
import { formatCount, formatTwd, formatUsd } from "../lib/ai-cost/format";
import { findModel, findPlan, parsePrices, prices } from "../lib/ai-cost/prices";
import { questions, scenarioNumbers } from "../lib/ai-cost/questions";
import { parseCount } from "../lib/ai-cost/usage";

const sourced = { source: "https://example.com/pricing", checkedAt: "2026-01-01" };

const fixture = parsePrices({
  fx: { usdTwd: 30, ...sourced },
  plans: [
    { id: "a-free", vendor: "anthropic", name: "A Free", price: { amount: 0, currency: "USD" }, apiCredit: null, note: null, ...sourced },
    { id: "a-max", vendor: "anthropic", name: "A Max", price: { amount: 100, currency: "USD" }, apiCredit: { amount: 100, currency: "USD" }, note: null, ...sourced },
    { id: "o-plus", vendor: "openai", name: "O Plus", price: { amount: 690, currency: "TWD" }, apiCredit: null, note: null, ...sourced },
  ],
  models: [
    { id: "a-mid", vendor: "anthropic", name: "A Mid", inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, ...sourced },
    { id: "o-mid", vendor: "openai", name: "O Mid", inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, ...sourced },
  ],
});

describe("compare()", () => {
  test("300 chats on a $2/$10 model: 300 × (5,000 × 2 + 2,000 × 10) / 1M = US$9 = NT$270 at 30", () => {
    const c = compare({ usage: { unit: "chat", count: 300 }, model: findModel(fixture, "o-mid"), prices: fixture });
    expect(c.perUnit.usd).toBeCloseTo(0.03, 10);
    expect(c.monthly.usd).toBeCloseTo(9, 10);
    expect(c.monthly.twd).toBeCloseTo(270, 10);
  });

  test("an agent session bills 10% of 2M input at the input rate and 90% at the cache-read rate", () => {
    const c = compare({ usage: { unit: "agentSession", count: 10 }, model: findModel(fixture, "a-mid"), prices: fixture });
    expect(c.perUnit.usd).toBeCloseTo((200_000 * 2 + 1_800_000 * 0.1 + 40_000 * 10) / 1_000_000, 10);
    expect(c.monthly.twd).toBeCloseTo(9.8 * 30, 10);
  });

  test("lists only the model vendor's plans, converts TWD prices, and keeps API credit out of the price", () => {
    const anthropic = compare({ usage: { unit: "chat", count: 1 }, model: findModel(fixture, "a-mid"), prices: fixture });
    expect(anthropic.plans.map((r) => r.plan.id)).toEqual(["a-free", "a-max"]);
    expect(anthropic.plans[0].kind).toBe("free");
    const max = anthropic.plans[1];
    expect(max.monthly).toEqual({ usd: 100, twd: 3000 });
    expect(max.credit).toEqual({ usd: 100, twd: 3000 });

    const openai = compare({ usage: { unit: "chat", count: 1 }, model: findModel(fixture, "o-mid"), prices: fixture });
    expect(openai.plans.map((r) => r.plan.id)).toEqual(["o-plus"]);
    expect(openai.plans[0].monthly.usd).toBeCloseTo(23, 10);
    expect(openai.plans[0].monthly.twd).toBe(690);
  });

  test("break-even: US$100 against US$0.98 a session is 102 sessions; NT$690 against US$0.03 a chat at 30 is 766 chats", () => {
    const sessions = compare({ usage: { unit: "agentSession", count: 0 }, model: findModel(fixture, "a-mid"), prices: fixture });
    expect(sessions.plans[1].subscriptionWinsAbove).toBe(102);
    const chats = compare({ usage: { unit: "chat", count: 0 }, model: findModel(fixture, "o-mid"), prices: fixture });
    expect(chats.plans[0].subscriptionWinsAbove).toBe(766);
  });

  test.each([
    ["claude-max", "claude-opus-5-6", "agentSession"],
    ["claude-ultra", "claude-sonnet-5-6", "agentSession"],
    ["chatgpt-plus", "gpt-6.2-sol", "chat"],
    ["chatgpt-pro-200", "gpt-6.3-astra", "mtok"],
  ])("on current prices, %s never loses to %s API above the break-even, never wins at it (%s)", (planId, modelId, unit) => {
    const model = findModel(prices, modelId);
    const row = (count) => compare({ usage: { unit, count }, model, prices }).plans.find((r) => r.plan.id === planId);
    const n = row(0).subscriptionWinsAbove;
    expect(n).toBeGreaterThan(0);
    expect(row(n).verdict.cheaper).not.toBe("plan");
    expect(row(n + 1).verdict.cheaper).not.toBe("api");
  });
});

describe("verdict", () => {
  const maxAt = (count) => compare({ usage: { unit: "agentSession", count }, model: findModel(fixture, "a-mid"), prices: fixture }).plans[1];
  const plusAt = (count) => compare({ usage: { unit: "mtok", count }, model: findModel(fixture, "o-mid"), prices: fixture }).plans[0];

  test("whole counts: 102 sessions at NT$29.4 cost NT$2,998.8, so the API saves NT$1.2 against NT$3,000; 103 sessions and Max saves NT$28.2", () => {
    expect(maxAt(102).subscriptionWinsAbove).toBe(102);
    expect(maxAt(102).verdict.cheaper).toBe("api");
    expect(maxAt(102).verdict.saving.twd).toBeCloseTo(1.2, 9);
    expect(maxAt(103).verdict.cheaper).toBe("plan");
    expect(maxAt(103).verdict.saving.twd).toBeCloseTo(28.2, 9);
  });

  test("million tokens: NT$690 against NT$120 a MTok breaks even at 5.75, not floored to 5", () => {
    expect(plusAt(0).subscriptionWinsAbove).toBeCloseTo(5.75, 9);
    expect(formatCount(plusAt(0).subscriptionWinsAbove)).toBe("5.75");
    expect(plusAt(5.7).verdict).toEqual({ cheaper: "api", saving: { usd: expect.closeTo(0.2, 9), twd: expect.closeTo(6, 9) } });
    expect(plusAt(5.8).verdict).toEqual({ cheaper: "plan", saving: { usd: expect.closeTo(0.2, 9), twd: expect.closeTo(6, 9) } });
  });

  test("a gap under NT$0.5 either way is a tie with no saving", () => {
    expect(plusAt(5.75).verdict).toEqual({ cheaper: "tie" });
    expect(plusAt(5.747).verdict).toEqual({ cheaper: "tie" });
    expect(plusAt(5.753).verdict).toEqual({ cheaper: "tie" });
  });

  test("QA case (2026-12-22 prices): NT$630 Pro against NT$265.6 a MTok of Opus breaks even at 2.37, so at 2.2 MTok the API saves NT$46", () => {
    const qa = parsePrices({
      fx: { usdTwd: 33.2, ...sourced },
      plans: [{ id: "claude-pro", vendor: "anthropic", name: "Claude Pro", price: { amount: 630, currency: "TWD" }, apiCredit: null, note: null, ...sourced }],
      models: [{ id: "claude-opus-5-6", vendor: "anthropic", name: "Claude Opus 5.6", inputPerMTok: 4, outputPerMTok: 20, cacheReadPerMTok: 0.2, ...sourced }],
    });
    const perMTokTwd = (0.75 * 4 + 0.25 * 20) * 33.2;
    const pro = compare({ usage: { unit: "mtok", count: 2.2 }, model: findModel(qa, "claude-opus-5-6"), prices: qa }).plans[0];
    expect(pro.subscriptionWinsAbove).toBeCloseTo(630 / perMTokTwd, 9);
    expect(formatCount(pro.subscriptionWinsAbove)).toBe("2.37");
    expect(pro.verdict.cheaper).toBe("api");
    expect(pro.verdict.saving.twd).toBeCloseTo(630 - 2.2 * perMTokTwd, 9);
    expect(formatTwd(pro.verdict.saving.twd)).toBe("NT$46");
  });

  test("on current prices, the side named cheaper is the one with the lower monthly cost, and the saving is the gap", () => {
    for (const model of prices.models) {
      for (const unit of ["chat", "agentSession", "mtok"]) {
        for (const count of [0, 0.5, 2.2, 7, 49, 50, 94.5, 300, 5000]) {
          const c = compare({ usage: { unit, count }, model, prices });
          for (const row of c.plans) {
            if (row.kind !== "paid") continue;
            const gap = c.monthly.twd - row.monthly.twd;
            if (Math.abs(gap) < 0.5) {
              expect(row.verdict).toEqual({ cheaper: "tie" });
            } else {
              expect(row.verdict.cheaper).toBe(gap > 0 ? "plan" : "api");
              expect(row.verdict.saving.twd).toBeCloseTo(Math.abs(gap), 9);
            }
          }
        }
      }
    }
  });
});

describe("parseCount()", () => {
  test.each([
    ["chat", "2.9", 2],
    ["agentSession", "60", 60],
    ["mtok", "2.9", 2.9],
    ["mtok", "-3", 0],
    ["chat", "", 0],
    ["chat", "abc", 0],
  ])("%s %p is %p", (unit, text, expected) => {
    expect(parseCount(unit, text)).toBe(expected);
  });
});

describe("money formatting", () => {
  test.each([
    [formatTwd(3200), "NT$3,200"],
    [formatTwd(6507.2), "NT$6,507"],
    [formatTwd(4.98), "NT$5"],
    [formatTwd(0.0498), "NT$0.05"],
    [formatUsd(1.96), "US$1.96"],
    [formatUsd(100), "US$100"],
    [formatUsd(0.0015), "US$0.0015"],
    [formatUsd(0), "US$0"],
    [formatCount(2.5), "2.5"],
    [formatCount(1234), "1,234"],
  ])("%s", (actual, expected) => {
    expect(actual).toBe(expected);
  });
});

const rate = (id) => raw.models.find((m) => m.id === id);
const fx = raw.fx.usdTwd;
const planTwd = (id) => {
  const { amount, currency } = raw.plans.find((p) => p.id === id).price;
  return currency === "TWD" ? amount : amount * fx;
};
const sessionUsd = (id) => {
  const m = rate(id);
  return (200_000 * m.inputPerMTok + 1_800_000 * m.cacheReadPerMTok + 40_000 * m.outputPerMTok) / 1_000_000;
};
const chatUsd = (id) => (5_000 * rate(id).inputPerMTok + 2_000 * rate(id).outputPerMTok) / 1_000_000;
const answerOf = (slug) => questions.find((q) => q.slug === slug).answer(prices);

describe("long-tail answers are computed from prices.json", () => {
  test("claude-max-vs-api names the Opus break-even derived from the raw rates", () => {
    const n = Math.floor(planTwd("claude-max") / (sessionUsd("claude-opus-5-6") * fx));
    expect(answerOf("claude-max-vs-api")).toContain(`超過 ${n} 次`);
  });

  test("claude-code-monthly-cost gives 100 Opus sessions in TWD", () => {
    expect(answerOf("claude-code-monthly-cost")).toContain(formatTwd(100 * sessionUsd("claude-opus-5-6") * fx));
  });

  test("chatgpt-plus-vs-api names the Plus break-even in chats", () => {
    const n = Math.floor(planTwd("chatgpt-plus") / (chatUsd("gpt-6.2-sol") * fx));
    expect(answerOf("chatgpt-plus-vs-api")).toContain(`超過 ${n.toLocaleString("en-US")} 次對話`);
  });

  test("chatgpt-pro-vs-claude-max names the cheaper plan of each tier and the gap", () => {
    const cheaper = (a, b) => (planTwd(a) < planTwd(b) ? a : b);
    const name = (id) => raw.plans.find((p) => p.id === id).name;
    const answer = answerOf("chatgpt-pro-vs-claude-max");
    for (const [a, b] of [["claude-max", "chatgpt-pro-100"], ["claude-ultra", "chatgpt-pro-200"]]) {
      expect(answer).toContain(`${name(cheaper(a, b))} 便宜 ${formatTwd(Math.abs(planTwd(a) - planTwd(b)))}`);
    }
  });

  test("ai-agent-api-cost gives the priciest model's month of 30 sessions", () => {
    expect(answerOf("ai-agent-api-cost")).toContain(formatTwd(30 * sessionUsd("gpt-6.3-astra") * fx));
  });

  test("every answer changes when the prices change", () => {
    const changed = parsePrices({
      ...structuredClone(raw),
      plans: raw.plans.map((p) => ({ ...p, price: { ...p.price, amount: p.price.amount * 2 } })),
      models: raw.models.map((m) => ({ ...m, inputPerMTok: m.inputPerMTok * 3, outputPerMTok: m.outputPerMTok * 3 })),
    });
    for (const q of questions) expect(q.answer(changed)).not.toBe(q.answer(prices));
  });

  test("every question has a unique slug, builds its table, and ships no placeholder text", () => {
    expect(new Set(questions.map((q) => q.slug)).size).toBe(questions.length);
    for (const q of questions) {
      const numbers = scenarioNumbers(q, prices);
      expect(numbers.models.map((c) => c.model.id)).toEqual([...q.modelIds]);
      expect(numbers.plans.map((p) => p.row.plan.id)).toEqual([...q.planIds]);
      for (const { row, against } of numbers.plans) expect(against.vendor).toBe(findPlan(prices, row.plan.id).vendor);
      expect(q.answer(prices)).not.toMatch(/TODO|TBD|undefined|NaN/);
    }
  });
});
