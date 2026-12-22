"use client";

import { useState } from "react";
import { compare, type PlanRow } from "@/lib/ai-cost/compare";
import { formatCount, formatMoney, formatTwd, formatUsd } from "@/lib/ai-cost/format";
import { VENDORS, findModel, prices, type Vendor } from "@/lib/ai-cost/prices";
import { parseCount, usageUnitIds, usageUnits, type UsageUnitId } from "@/lib/ai-cost/usage";

const VENDOR_LABEL = { openai: "ChatGPT（OpenAI）", anthropic: "Claude（Anthropic）" } as const satisfies Record<Vendor, string>;

const DEFAULT_UNIT: UsageUnitId = "chat";
const DEFAULT_MODEL = "gpt-6.2-sol";

function Verdict({ row, count }: { row: PlanRow; count: number }) {
  if (row.kind === "free") return <>免費，但用量上限最低</>;
  if (count > row.subscriptionWinsAbove) return <>訂閱省 {formatTwd(row.apiMinusPlan.twd)}</>;
  if (row.apiMinusPlan.twd > -0.5) return <>差不多</>;
  return <>API 省 {formatTwd(-row.apiMinusPlan.twd)}</>;
}

export function AiCostCalculator() {
  const [unit, setUnit] = useState<UsageUnitId>(DEFAULT_UNIT);
  const [countText, setCountText] = useState(String(usageUnits[DEFAULT_UNIT].defaultCount));
  const [modelId, setModelId] = useState(DEFAULT_MODEL);
  const count = parseCount(unit, countText);
  const result = compare({ usage: { unit, count }, model: findModel(prices, modelId), prices });
  const { countSuffix: suffix, step } = usageUnits[unit];

  const chooseUnit = (next: UsageUnitId) => {
    setUnit(next);
    setCountText(String(usageUnits[next].defaultCount));
  };

  return (
    <div className="ai-calc">
      <form className="ai-calc-form" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="ai-calc-units">
          <legend>用量單位</legend>
          {usageUnitIds.map((id) => (
            <label key={id}>
              <input type="radio" name="unit" value={id} checked={unit === id} onChange={() => chooseUnit(id)} />
              <span>{usageUnits[id].label}</span>
            </label>
          ))}
        </fieldset>
        <div className="ai-calc-fields">
          <label className="ai-calc-field">
            <span>每月用量</span>
            <span className="ai-calc-count">
              <input
                type="number"
                inputMode={step === 1 ? "numeric" : "decimal"}
                min={0}
                step={step}
                value={countText}
                onChange={(e) => setCountText(e.target.value)}
                onBlur={() => setCountText(String(count))}
              />
              <span aria-hidden="true">{suffix}</span>
            </span>
          </label>
          <label className="ai-calc-field">
            <span>模型</span>
            <select value={modelId} onChange={(e) => setModelId(e.target.value)}>
              {VENDORS.map((vendor) => (
                <optgroup key={vendor} label={VENDOR_LABEL[vendor]}>
                  {prices.models
                    .filter((m) => m.vendor === vendor)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
        <p className="ai-calc-assumption">{usageUnits[unit].assumption}</p>
      </form>

      <p className="ai-calc-api" role="status">
        用 {result.model.name} 的 API，每月 {formatCount(count)} {suffix}，約 <strong>{formatTwd(result.monthly.twd)}</strong>（
        {formatUsd(result.monthly.usd)}）。平均每{suffix} {formatTwd(result.perUnit.twd)}。
      </p>

      <div className="ai-table-wrap">
        <table className="ai-table">
          <caption>{VENDOR_LABEL[result.model.vendor]}的訂閱方案，只比月費</caption>
          <thead>
            <tr>
              <th scope="col">方案</th>
              <th scope="col">月費</th>
              <th scope="col">超過多少，訂閱比較便宜</th>
              <th scope="col">以你的用量</th>
            </tr>
          </thead>
          <tbody>
            {result.plans.map((row) => (
              <tr key={row.plan.id} data-plan={row.plan.id}>
                <th scope="row">
                  {row.plan.name}
                  {row.plan.apiCredit && <span className="ai-sub">另附 API 額度 {formatMoney(row.plan.apiCredit)}／月，未折抵</span>}
                </th>
                <td className="ai-num">
                  {row.kind === "paid" ? formatTwd(row.monthly.twd) : "免費"}
                  {row.kind === "paid" && <span className="ai-sub">{formatUsd(row.monthly.usd)}</span>}
                </td>
                <td data-cell="break-even">
                  {row.kind === "paid" ? `每月超過 ${formatCount(row.subscriptionWinsAbove)} ${suffix}` : "—"}
                </td>
                <td data-cell="verdict">
                  <Verdict row={row} count={count} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
