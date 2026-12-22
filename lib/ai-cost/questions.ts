import { compare, paidRow, type Comparison, type PlanRow } from "./compare";
import { formatCount, formatMoney, formatTwd, formatUsd } from "./format";
import { findModel, findPlan, pricesUpdatedAt, type ApiModel, type Prices } from "./prices";
import type { Usage } from "./usage";

type PaidRow = Extract<PlanRow, { kind: "paid" }>;

export const CALCULATOR = {
  path: "/tools/ai-cost/",
  title: "AI 訂閱 vs API 成本計算機",
  description: `ChatGPT、Claude 的訂閱方案跟直接用 API，每月哪個便宜？選用量和模型，算出每個方案從幾次開始比 API 便宜。價格附官方來源，更新於 ${pricesUpdatedAt}。`,
} as const;

export type Question = {
  slug: string;
  question: string;
  scenario: Usage;
  modelIds: readonly [string, ...string[]];
  planIds: readonly string[];
  answer: (prices: Prices) => string;
  myCase: string | null;
};

export type ScenarioNumbers = {
  usage: Usage;
  models: Comparison[];
  plans: { row: PaidRow; against: ApiModel }[];
  model: (id: string) => Comparison;
  plan: (id: string) => PaidRow;
};

export function scenarioNumbers(q: Pick<Question, "scenario" | "modelIds" | "planIds">, prices: Prices): ScenarioNumbers {
  const models = q.modelIds.map((id) => compare({ usage: q.scenario, model: findModel(prices, id), prices }));
  const model = (id: string) => {
    const found = models.find((c) => c.model.id === id);
    if (!found) throw new Error(`${id} is not among ${q.modelIds.join(", ")}`);
    return found;
  };
  const againstFor = (planId: string) => {
    const { vendor } = findPlan(prices, planId);
    const against = models.find((c) => c.model.vendor === vendor);
    if (!against) throw new Error(`${planId} needs a ${vendor} model among ${q.modelIds.join(", ")}`);
    return against;
  };
  const plans = q.planIds.map((id) => {
    const against = againstFor(id);
    return { row: paidRow(against, id), against: against.model };
  });
  return { usage: q.scenario, models, plans, model, plan: (id) => paidRow(againstFor(id), id) };
}

type Spec = Omit<Question, "answer"> & { write: (n: ScenarioNumbers) => string };

const define = ({ write, ...q }: Spec): Question => ({ ...q, answer: (prices) => write(scenarioNumbers(q, prices)) });

const priceGap = (a: PaidRow, b: PaidRow) => {
  const gap = a.monthly.twd - b.monthly.twd;
  if (Math.abs(gap) < 1) return "價格幾乎一樣";
  return `${(gap < 0 ? a : b).plan.name} 便宜 ${formatTwd(Math.abs(gap))}`;
};

const cheapest = (models: Comparison[]) => models.reduce((a, b) => (b.monthly.usd < a.monthly.usd ? b : a));
const priciest = (models: Comparison[]) => models.reduce((a, b) => (b.monthly.usd > a.monthly.usd ? b : a));

export const questions: Question[] = [
  define({
    slug: "claude-max-vs-api",
    question: "每月用量多少，Claude Max 才比 API 划算？",
    scenario: { unit: "agentSession", count: 60 },
    modelIds: ["claude-opus-5-6", "claude-sonnet-5-6"],
    planIds: ["claude-pro", "claude-max", "claude-ultra"],
    myCase: null,
    write: (n) => {
      const opus = n.model("claude-opus-5-6");
      const sonnet = n.model("claude-sonnet-5-6");
      const max = paidRow(opus, "claude-max");
      return [
        `以 Claude Code 這類 agent 工作階段來算，用 ${opus.model.name} 每月超過 ${formatCount(max.subscriptionWinsAbove)} 次，${max.plan.name}（每月 ${formatMoney(max.plan.price)}）就比 API 便宜。`,
        `用 ${sonnet.model.name} 的話，要超過 ${formatCount(paidRow(sonnet, "claude-max").subscriptionWinsAbove)} 次。`,
        `一次工作階段的 API 成本約 ${formatTwd(opus.perUnit.twd)}（${opus.model.name}）或 ${formatTwd(sonnet.perUnit.twd)}（${sonnet.model.name}）。`,
      ].join("");
    },
  }),
  define({
    slug: "claude-code-monthly-cost",
    question: "Claude Code 重度使用一個月要花多少錢？",
    scenario: { unit: "agentSession", count: 100 },
    modelIds: ["claude-opus-5-6", "claude-sonnet-5-6"],
    planIds: ["claude-pro", "claude-max", "claude-ultra"],
    myCase: null,
    write: (n) => {
      const opus = n.model("claude-opus-5-6");
      const sonnet = n.model("claude-sonnet-5-6");
      const [pro, max, ultra] = [n.plan("claude-pro"), n.plan("claude-max"), n.plan("claude-ultra")];
      return [
        `照 API 價格算，每月 ${formatCount(n.usage.count)} 次工作階段，${opus.model.name} 約 ${formatTwd(opus.monthly.twd)}（${formatUsd(opus.monthly.usd)}），${sonnet.model.name} 約 ${formatTwd(sonnet.monthly.twd)}（${formatUsd(sonnet.monthly.usd)}）。`,
        `訂閱的話，${pro.plan.name} 每月 ${formatMoney(pro.plan.price)} 起就含 Claude Code。`,
        `用量大多半要 ${max.plan.name}（${formatMoney(max.plan.price)}）或 ${ultra.plan.name}（${formatMoney(ultra.plan.price)}），但方案有用量上限，可能先用完。`,
      ].join("");
    },
  }),
  define({
    slug: "chatgpt-plus-vs-api",
    question: "ChatGPT Plus 跟直接用 API，哪個便宜？",
    scenario: { unit: "chat", count: 300 },
    modelIds: ["gpt-6.2-sol", "gpt-6.3-astra"],
    planIds: ["chatgpt-go", "chatgpt-plus"],
    myCase: null,
    write: (n) => {
      const sol = n.model("gpt-6.2-sol");
      const plus = paidRow(sol, "chatgpt-plus");
      const verdict =
        plus.verdict.cheaper === "tie"
          ? `${plus.plan.name} 跟 API 差不多`
          : plus.verdict.cheaper === "plan"
            ? `${plus.plan.name} 比較便宜`
            : `API 比較便宜，每月省 ${formatTwd(plus.verdict.saving.twd)}`;
      return [
        `看你每月聊幾次。${plus.plan.name} 每月 ${formatTwd(plus.monthly.twd)}；改用 ${sol.model.name} 的 API，一次一般對話約 ${formatTwd(sol.perUnit.twd)}。`,
        `每月超過 ${formatCount(plus.subscriptionWinsAbove)} 次對話，${plus.plan.name} 才比較便宜。`,
        `每月 ${formatCount(n.usage.count)} 次的話，API 約 ${formatTwd(sol.monthly.twd)}，${verdict}。`,
      ].join("");
    },
  }),
  define({
    slug: "chatgpt-pro-vs-claude-max",
    question: "ChatGPT Pro 和 Claude Max／Ultra，用量大的人選哪個？",
    scenario: { unit: "agentSession", count: 100 },
    modelIds: ["gpt-6.3-astra", "claude-fable-5-2"],
    planIds: ["chatgpt-pro-100", "chatgpt-pro-200", "chatgpt-pro-500", "claude-max", "claude-ultra"],
    myCase: null,
    write: (n) => {
      const pro100 = n.plan("chatgpt-pro-100");
      const pro200 = n.plan("chatgpt-pro-200");
      const pro500 = n.plan("chatgpt-pro-500");
      const max = n.plan("claude-max");
      const ultra = n.plan("claude-ultra");
      const all = [pro100, pro200, pro500, max, ultra];
      const credited = all.filter((row) => row.credit !== null);
      const credits =
        credited.length === all.length ? "這幾個方案都另附 API 額度。" : credited.length > 0 ? `${credited.map((row) => row.plan.name).join("、")} 另附 API 額度。` : "";
      return [
        `只看月費，兩家的級距很接近：${max.plan.name} 是 ${formatMoney(max.plan.price)}，${pro100.plan.name} 是 ${formatMoney(pro100.plan.price)}，${priceGap(max, pro100)}；`,
        `${ultra.plan.name} 是 ${formatMoney(ultra.plan.price)}，${pro200.plan.name} 是 ${formatMoney(pro200.plan.price)}，${priceGap(ultra, pro200)}。`,
        `用量再大，還有 ${pro500.plan.name}（${formatMoney(pro500.plan.price)}）。${credits}`,
        "兩家都沒公開 token 用量上限，選你主要用的那家模型比較實際。",
      ].join("");
    },
  }),
  define({
    slug: "ai-agent-api-cost",
    question: "自己跑 AI agent 用 API，一個月大概多少錢？",
    scenario: { unit: "agentSession", count: 30 },
    modelIds: ["gpt-6-luna", "claude-haiku-5-5", "gpt-6.1-terra", "gpt-6.2-sol", "claude-sonnet-5-6", "claude-opus-5-6", "claude-fable-5-2", "gpt-6.3-astra"],
    planIds: [],
    myCase: null,
    write: (n) => {
      const low = cheapest(n.models);
      const high = priciest(n.models);
      const sonnet = n.model("claude-sonnet-5-6");
      return [
        `看模型，最貴和最便宜差到 ${formatCount(Math.round(high.monthly.usd / low.monthly.usd))} 倍。`,
        `每月跑 ${formatCount(n.usage.count)} 次 agent 工作階段，從 ${low.model.name} 的約 ${formatTwd(low.monthly.twd)}，到 ${high.model.name} 的約 ${formatTwd(high.monthly.twd)}。`,
        `中間的 ${sonnet.model.name} 約 ${formatTwd(sonnet.monthly.twd)}（${formatUsd(sonnet.monthly.usd)}）。`,
      ].join("");
    },
  }),
];

export const questionBySlug = (slug: string) => questions.find((q) => q.slug === slug);

export const questionPath = (q: Pick<Question, "slug">) => `${CALCULATOR.path}${q.slug}/`;
