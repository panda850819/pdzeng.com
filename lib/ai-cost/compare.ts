import type { ApiModel, Fx, Money, Plan, Prices } from "./prices";
import { usageUnits, type Usage, type UsageUnitId } from "./usage";

const TOKENS_PER_MTOK = 1_000_000;
const FLOAT_SLACK = 1e-9;
const TIE_BELOW_TWD = 0.5;

export type Cost = { usd: number; twd: number };

export type Verdict = { cheaper: "plan" | "api"; saving: Cost } | { cheaper: "tie" };

export type PlanRow =
  | { kind: "free"; plan: Plan }
  | { kind: "paid"; plan: Plan; monthly: Cost; credit: Cost | null; subscriptionWinsAbove: number; verdict: Verdict };

export type Comparison = { usage: Usage; model: ApiModel; perUnit: Cost; monthly: Cost; plans: PlanRow[] };

const fromUsd = (usd: number, fx: Fx): Cost => ({ usd, twd: usd * fx.usdTwd });

export function moneyCost(money: Money, fx: Fx): Cost {
  switch (money.currency) {
    case "USD":
      return fromUsd(money.amount, fx);
    case "TWD":
      return { usd: money.amount / fx.usdTwd, twd: money.amount };
    default: {
      const unknown: never = money.currency;
      return unknown;
    }
  }
}

function apiCostPerUnitUsd(unit: UsageUnitId, model: ApiModel): number {
  const { input, output, cacheReadShare } = usageUnits[unit].tokens;
  const cached = input * cacheReadShare;
  return ((input - cached) * model.inputPerMTok + cached * model.cacheReadPerMTok + output * model.outputPerMTok) / TOKENS_PER_MTOK;
}

function breakEven(unit: UsageUnitId, exact: number): number {
  return usageUnits[unit].step === 1 ? Math.floor(exact + FLOAT_SLACK) : exact;
}

function verdict(api: Cost, plan: Cost): Verdict {
  const gap = { usd: api.usd - plan.usd, twd: api.twd - plan.twd };
  if (Math.abs(gap.twd) < TIE_BELOW_TWD) return { cheaper: "tie" };
  if (gap.twd > 0) return { cheaper: "plan", saving: gap };
  return { cheaper: "api", saving: { usd: -gap.usd, twd: -gap.twd } };
}

function planRow(plan: Plan, unit: UsageUnitId, perUnitUsd: number, api: Cost, fx: Fx): PlanRow {
  const monthly = moneyCost(plan.price, fx);
  if (monthly.usd === 0) return { kind: "free", plan };
  return {
    kind: "paid",
    plan,
    monthly,
    credit: plan.apiCredit && moneyCost(plan.apiCredit, fx),
    subscriptionWinsAbove: breakEven(unit, monthly.usd / perUnitUsd),
    verdict: verdict(api, monthly),
  };
}

export function compare({ usage, model, prices }: { usage: Usage; model: ApiModel; prices: Prices }): Comparison {
  const perUnitUsd = apiCostPerUnitUsd(usage.unit, model);
  const monthly = fromUsd(perUnitUsd * usage.count, prices.fx);
  return {
    usage,
    model,
    perUnit: fromUsd(perUnitUsd, prices.fx),
    monthly,
    plans: prices.plans.filter((plan) => plan.vendor === model.vendor).map((plan) => planRow(plan, usage.unit, perUnitUsd, monthly, prices.fx)),
  };
}

export function paidRow(comparison: Comparison, planId: string): Extract<PlanRow, { kind: "paid" }> {
  const row = comparison.plans.find((r) => r.plan.id === planId);
  if (row?.kind !== "paid") throw new Error(`${planId} is not a paid ${comparison.model.vendor} plan`);
  return row;
}
