type UsageUnit = {
  label: string;
  countSuffix: string;
  defaultCount: number;
  step: 1 | "any";
  tokens: { input: number; output: number; cacheReadShare: number };
  assumption: string;
};

export const usageUnits = {
  chat: {
    label: "一般對話",
    countSuffix: "次對話",
    defaultCount: 300,
    step: 1,
    tokens: { input: 5_000, output: 2_000, cacheReadShare: 0 },
    assumption: "一次一般對話約來回 4 輪：輸入共 5,000 token、輸出共 2,000 token，不算快取。",
  },
  agentSession: {
    label: "Claude Code／agent 工作階段",
    countSuffix: "次工作階段",
    defaultCount: 60,
    step: 1,
    tokens: { input: 2_000_000, output: 40_000, cacheReadShare: 0.9 },
    assumption:
      "一次 Claude Code／agent 工作階段約呼叫模型 40 次，每次帶 5 萬 token 上下文：輸入共 200 萬 token，其中 90% 命中快取；輸出共 4 萬 token。",
  },
  mtok: {
    label: "直接輸入百萬 token",
    countSuffix: "百萬 token",
    defaultCount: 50,
    step: "any",
    tokens: { input: 750_000, output: 250_000, cacheReadShare: 0 },
    assumption: "每 100 萬 token 照常見的 3:1 拆：75 萬輸入、25 萬輸出，不算快取。",
  },
} as const satisfies Record<string, UsageUnit>;

export type UsageUnitId = keyof typeof usageUnits;

export const usageUnitIds = Object.keys(usageUnits) as UsageUnitId[];

export type Usage = { unit: UsageUnitId; count: number };

export function parseCount(unit: UsageUnitId, text: string): number {
  const count = Math.max(0, Number(text) || 0);
  return usageUnits[unit].step === 1 ? Math.floor(count) : count;
}
