import Link from "next/link";
import { Icon } from "@/components/icon";
import { formatCount, formatMoney, formatTwd, formatUsd } from "@/lib/ai-cost/format";
import { prices, pricesUpdatedAt } from "@/lib/ai-cost/prices";
import { CALCULATOR, questionPath, questions, scenarioNumbers, type Question } from "@/lib/ai-cost/questions";
import { usageUnits } from "@/lib/ai-cost/usage";
import { faqPageJsonLd, jsonLdScriptProps } from "@/lib/json-ld";

export function AiCostQuestionPage({ question }: { question: Question }) {
  const numbers = scenarioNumbers(question, prices);
  const unit = usageUnits[question.scenario.unit];
  const others = questions.filter((q) => q.slug !== question.slug);
  const answer = question.answer(prices);
  const path = questionPath(question);
  return (
    <article className="page page-read ai-cost ai-q" lang="zh-Hant">
      <script {...jsonLdScriptProps(faqPageJsonLd({ path, items: [{ question: question.question, answer, path }] }))} />
      <header className="essay-head">
        <Link className="essay-back" href={CALCULATOR.path}>
          <Icon name="arrow-left" />
          {CALCULATOR.title}
        </Link>
        <h1 className="page-title font-display text-2xl font-bold">{question.question}</h1>
      </header>
      <p className="ai-answer">{answer}</p>

      <section className="ai-sec" aria-labelledby="ai-q-numbers">
        <h2 id="ai-q-numbers" className="text-lg font-bold">
          怎麼算出來的
        </h2>
        <p className="ai-sec-lede">
          情境是每月 {formatCount(question.scenario.count)} {unit.countSuffix}。{unit.assumption}
        </p>
        <div className="ai-table-wrap">
          <table className="ai-table">
            <caption>API 每月成本</caption>
            <thead>
              <tr>
                <th scope="col">模型</th>
                <th scope="col">每{unit.countSuffix}</th>
                <th scope="col">每月</th>
              </tr>
            </thead>
            <tbody>
              {numbers.models.map((c) => (
                <tr key={c.model.id}>
                  <th scope="row">{c.model.name}</th>
                  <td className="ai-num">{formatTwd(c.perUnit.twd)}</td>
                  <td className="ai-num">
                    {formatTwd(c.monthly.twd)}
                    <span className="ai-sub">{formatUsd(c.monthly.usd)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {numbers.plans.length > 0 && (
          <div className="ai-table-wrap">
            <table className="ai-table">
              <caption>訂閱方案，只比月費</caption>
              <thead>
                <tr>
                  <th scope="col">方案</th>
                  <th scope="col">月費</th>
                  <th scope="col">超過多少，訂閱比較便宜</th>
                </tr>
              </thead>
              <tbody>
                {numbers.plans.map(({ row, against }) => (
                  <tr key={row.plan.id}>
                    <th scope="row">
                      {row.plan.name}
                      {row.plan.apiCredit && <span className="ai-sub">另附 API 額度 {formatMoney(row.plan.apiCredit)}／月，未折抵</span>}
                    </th>
                    <td className="ai-num">
                      {formatTwd(row.monthly.twd)}
                      <span className="ai-sub">{formatUsd(row.monthly.usd)}</span>
                    </td>
                    <td>
                      每月超過 {formatCount(row.subscriptionWinsAbove)} {unit.countSuffix}
                      <span className="ai-sub">對照 {against.name}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {question.myCase && (
        <section className="ai-sec" aria-labelledby="ai-q-case">
          <h2 id="ai-q-case" className="text-lg font-bold">
            我的實際用量
          </h2>
          <p className="ai-sec-lede">{question.myCase}</p>
        </section>
      )}

      <p className="ai-caveat">
        只比價格。訂閱方案的用量上限沒有公開成 token 數，可能先用完。價格更新於{" "}
        <time dateTime={pricesUpdatedAt}>{pricesUpdatedAt}</time>，來源列在計算機頁。
      </p>
      <p className="faq-cta-action">
        <Link className="faq-cta-link" href={CALCULATOR.path}>
          用計算機算你自己的用量 →
        </Link>
      </p>

      <nav className="ai-sec" aria-labelledby="ai-q-more">
        <h2 id="ai-q-more" className="text-lg font-bold">
          其他問題
        </h2>
        <ul className="ai-more-list">
          {others.map((q) => (
            <li key={q.slug}>
              <Link href={questionPath(q)}>{q.question}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
