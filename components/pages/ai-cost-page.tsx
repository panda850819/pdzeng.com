import Link from "next/link";
import { AiCostCalculator } from "@/components/ai-cost-calculator";
import { ExtLink } from "@/components/ext-link";
import { moneyCost } from "@/lib/ai-cost/compare";
import { formatMoney, formatTwd } from "@/lib/ai-cost/format";
import { prices, pricesUpdatedAt } from "@/lib/ai-cost/prices";
import { faqPageJsonLd, jsonLdScriptProps, webApplicationJsonLd } from "@/lib/json-ld";
import { CALCULATOR, questionPath, questions } from "@/lib/ai-cost/questions";
import { usageUnitIds, usageUnits } from "@/lib/ai-cost/usage";

const domain = (url: string) => new URL(url).hostname.split(".").slice(-2).join(".");

function Source({ href, label = domain(href) }: { href: string; label?: string }) {
  return (
    <ExtLink className="ai-source" href={href}>
      {label}
    </ExtLink>
  );
}

const rateFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const rate = (perMTok: number) => `$${Number.isInteger(perMTok) ? perMTok : rateFormat.format(perMTok)}`;

export function AiCostPage() {
  const { fx } = prices;
  return (
    <div className="page page-read ai-cost" lang="zh-Hant">
      <script
        {...jsonLdScriptProps(
          webApplicationJsonLd({ name: CALCULATOR.title, path: CALCULATOR.path, description: CALCULATOR.description, dateModified: pricesUpdatedAt }),
        )}
      />
      <script
        {...jsonLdScriptProps(
          faqPageJsonLd({
            path: CALCULATOR.path,
            items: questions.map((q) => ({ question: q.question, answer: q.answer(prices), path: questionPath(q) })),
          }),
        )}
      />
      <header>
        <h1 className="page-title font-display text-2xl font-bold">
          {CALCULATOR.title}
          <span className="page-tagline">ChatGPT、Claude 的月費，跟直接用 API 比哪個便宜？</span>
        </h1>
        <p className="ai-lede">
          用量少，API 比較便宜；用量大，訂閱比較便宜。打平點看你用哪個模型。選好用量和模型，下面會直接算出每個方案從幾次開始比 API 便宜。
        </p>
        <p className="now-updated tabular-nums">
          價格更新於 <time dateTime={pricesUpdatedAt}>{pricesUpdatedAt}</time>
        </p>
      </header>

      <section className="ai-sec" aria-labelledby="ai-calc-title">
        <h2 id="ai-calc-title" className="text-lg font-bold">
          算算看
        </h2>
        <AiCostCalculator />
      </section>

      <section className="ai-sec" aria-labelledby="ai-how-title">
        <h2 id="ai-how-title" className="text-lg font-bold">
          怎麼算
        </h2>
        <ul className="ai-notes">
          <li>只比價格。訂閱方案的用量上限沒有公開成 token 數，用得兇可能先碰到上限。</li>
          <li>方案附送的 API 額度另外列出，沒有從月費扣掉。</li>
          <li>
            訂閱方案都用官方價格頁在台灣顯示的新台幣價。API 價格和 Claude 方案附的 API 額度是美元，照臺灣銀行 {fx.checkedAt} 的即期賣出匯率 {fx.usdTwd}{" "}
            換算（<Source href={fx.source} label="臺灣銀行牌告匯率" />）。
          </li>
          <li>
            API 用標準費率，沒算快取寫入費和 Batch 折扣。Claude Haiku 5.5 用單次 prompt 10 萬 token 以內的費率，超過時輸入每百萬 token
            US$0.50、輸出 US$2.50。OpenAI 用單次輸入 27.2 萬 token 以內的短上下文費率。
          </li>
          {usageUnitIds.map((id) => (
            <li key={id}>{usageUnits[id].assumption}</li>
          ))}
        </ul>
      </section>

      <section className="ai-sec" aria-labelledby="ai-plans-title">
        <h2 id="ai-plans-title" className="text-lg font-bold">
          訂閱方案月費
        </h2>
        <div className="ai-table-wrap">
          <table className="ai-table">
            <caption className="sr-only">ChatGPT 與 Claude 訂閱方案月費</caption>
            <thead>
              <tr>
                <th scope="col">方案</th>
                <th scope="col">月費</th>
                <th scope="col">來源</th>
              </tr>
            </thead>
            <tbody>
              {prices.plans.map((plan) => (
                <tr key={plan.id}>
                  <th scope="row">
                    {plan.name}
                    {plan.apiCredit && <span className="ai-sub">另附 API 額度 {formatMoney(plan.apiCredit)}／月</span>}
                    {plan.note && <span className="ai-sub">{plan.note}</span>}
                  </th>
                  <td className="ai-num">
                    {plan.price.amount === 0 ? "免費" : formatMoney(plan.price)}
                    {plan.price.currency === "USD" && plan.price.amount > 0 && (
                      <span className="ai-sub">約 {formatTwd(moneyCost(plan.price, fx).twd)}</span>
                    )}
                  </td>
                  <td>
                    <Source href={plan.source} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ai-sec" aria-labelledby="ai-api-title">
        <h2 id="ai-api-title" className="text-lg font-bold">
          API 價格
        </h2>
        <p className="ai-sec-lede">每 100 萬 token，美元，標準費率。</p>
        <div className="ai-table-wrap">
          <table className="ai-table">
            <caption className="sr-only">API 每 100 萬 token 價格（美元）</caption>
            <thead>
              <tr>
                <th scope="col">模型</th>
                <th scope="col">輸入</th>
                <th scope="col">輸出</th>
                <th scope="col">快取讀取</th>
                <th scope="col">來源</th>
              </tr>
            </thead>
            <tbody>
              {prices.models.map((model) => (
                <tr key={model.id}>
                  <th scope="row">{model.name}</th>
                  <td className="tabular-nums">{rate(model.inputPerMTok)}</td>
                  <td className="tabular-nums">{rate(model.outputPerMTok)}</td>
                  <td className="tabular-nums">{rate(model.cacheReadPerMTok)}</td>
                  <td>
                    <Source href={model.source} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ai-sec" aria-labelledby="ai-faq-title">
        <h2 id="ai-faq-title" className="text-lg font-bold">
          常見問題
        </h2>
        <div className="faq">
          {questions.map((q, i) => (
            <details key={q.slug} name="ai-faq" open={i === 0}>
              <summary>{q.question}</summary>
              <p>{q.answer(prices)}</p>
              <p>
                <Link className="ai-more" href={questionPath(q)}>
                  看完整計算 →
                </Link>
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
