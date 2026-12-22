import type { ApiModel, Fx, Money, Plan, Prices } from "./prices";
import { usageUnits, type Usage, type UsageUnitId } from "./usage";

const TOKENS_PER_MTOK = 1_000_000;
const FLOAT_SLACK = 1e-9;

export type Cost = { usd: number; twd: number };

export type PlanRow =
  | { kind: "free"; plan: Plan }
  | { kind: "paid"; plan: Plan; monthly: Cost; credit: Cost | null; subscriptionWinsAbove: number; apiMinusPlan: Cost };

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

export function apiCostPerUnitUsd(unit: UsageUnitId, model: ApiModel): number {
  const { input, output, cacheReadShare } = usageUnits[unit].tokens;
  const cached = input * cacheReadShare;
  return ((input - cached) * model.inputPerMTok + cached * model.cacheReadPerMTok + output * model.outputPerMTok) / TOKENS_PER_MTOK;
}

function planRow(plan: Plan, perUnitUsd: number, api: Cost, fx: Fx): PlanRow {
  const monthly = moneyCost(plan.price, fx);
  if (monthly.usd === 0) return { kind: "free", plan };
  return {
    kind: "paid",
    plan,
    monthly,
    credit: plan.apiCredit && moneyCost(plan.apiCredit, fx),
    subscriptionWinsAbove: Math.floor(monthly.usd / perUnitUsd + FLOAT_SLACK),
    apiMinusPlan: { usd: api.usd - monthly.usd, twd: api.twd - monthly.twd },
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
    plans: prices.plans.filter((plan) => plan.vendor === model.vendor).map((plan) => planRow(plan, perUnitUsd, monthly, prices.fx)),
  };
}

export function paidRow(comparison: Comparison, planId: string): Extract<PlanRow, { kind: "paid" }> {
  const row = comparison.plans.find((r) => r.plan.id === planId);
  if (row?.kind !== "paid") throw new Error(`${planId} is not a paid ${comparison.model.vendor} plan`);
  return row;
}
