import type { Metadata } from "next";
import Link from "next/link";
import { aboutFacts } from "@/lib/about-data";
import { companyUrl } from "@/lib/companies";
import { jobs } from "@/lib/home-data";
import { aboutCases } from "@/lib/content";
import { aboutPersonJsonLd, jsonLdScriptProps } from "@/lib/json-ld";
import { socials } from "@/lib/site-links";
import { POSITIONING } from "@/lib/site-meta";
import sources from "@/content/writing-sources.json";

export const metadata: Metadata = {
  title: "關於",
  description: "Panda Zeng（Panda Tseng）：做公司營運，2018 年進 Web3。",
};

const facts = aboutFacts(sources);

export default function AboutPage() {
  return (
    <div className="page page-read">
      <script {...jsonLdScriptProps(aboutPersonJsonLd(aboutCases))} />
      <h1 className="page-title font-display text-4xl font-semibold">
        關於 Panda
        <span className="page-tagline">{POSITIONING}</span>
      </h1>

      <div className="about-body">
        <div className="article about-prose" lang="zh-Hant">
          <p className="about-lead">
            我是 Panda，Panda Zeng，也寫作 Panda Tseng。我做公司營運，大到營運方針，小到公司裡大大小小的文書。對我來說，營運就是讓公司的人朝著正確的方向，透過觀察大小事件，一步步累積、一步步解決。
          </p>
          <h2 className="about-h3">從工程走進 Web3</h2>
          <p>
            我是資管出身，第一份工作是全端工程師，幫人力仲介公司做系統，讓上傳資料、下載資料到追蹤媒合狀態，都能在網頁上完成。
          </p>
          <p>
            碩士念到一半，我決定不把時間花在論文上，回北部學區塊鏈，一邊經營社群一邊投資。2018 年進入 Web3，之後一直待在這個產業；2020 年也和朋友一起創立了 <a href={companyUrl("WalkinCat")} target="_blank" rel="noreferrer">WalkinCat</a>，寫 AI、生產力與 Web3，目前暫停中。
          </p>

          <h2 className="about-h3">一路做營運</h2>
          <p>
            經營社群讓我有機會和 WOO Network 合作，後來進去做 Go-To-Market，從社群和 KOL 出發。之後好朋友找我一起創業，我是發動科技唯一的營運，薪資、客戶、人資都由我處理，營運就是從這裡開始的。
          </p>
          <p>
            到了 TONX，公司拿到新的投資、進入擴張期，我把很多時間花在招募，招到第一批核心工程師和產品經理，團隊從 10 人長到 50 人。後來家裡的貓咪龐龐身體不太好，我離開 TONX，想陪牠好好走完。
          </p>
          <p>
            之後加入 Yei Finance 擔任 Ops Manager，協助團隊建立工作流程，帶 Finance Ops 和 HR Ops 兩位成員搭配 AI，從零學到能獨立完成月結與招募。
          </p>

          <h2 className="about-h3">現在</h2>
          <p>
            8 月底離開 Yei，剛好遇上 30 歲的關口。這幾年的時間大多給了工作和 AI，現在想先找回自己的狀態，從健康和運動開始。最近在做什麼寫在 <Link href="/now/">Now</Link>，筆記和文章在<Link href="/writing/">寫作</Link>。
          </p>
        </div>

        <section className="about-career" aria-labelledby="about-career">
          <h2 id="about-career" className="about-h2">
            經歷
          </h2>
          <ol className="about-timeline">
            {jobs.map((job) => (
              <li key={`${job.company}-${job.role}`}>
                <time>{job.period}</time>
                {job.href ? (
                  <a className="about-co" href={job.href} target="_blank" rel="noreferrer">
                    {job.company}
                  </a>
                ) : (
                  <span className="about-co">{job.company}</span>
                )}
                <span className="about-role">{job.role}</span>
              </li>
            ))}
          </ol>
          <Link className="about-more" href="/cv/">
            完整經歷在 CV →
          </Link>
        </section>
      </div>

      <section id="cases" className="about-section about-cases" aria-labelledby="about-cases">
        <h2 id="about-cases" className="about-h2">
          案例
        </h2>
        {aboutCases.map((item) => (
          <article key={item.slug} id={item.slug} className="about-case" lang="zh-Hant" aria-labelledby={`${item.slug}-title`}>
            <h3 id={`${item.slug}-title`} className="about-case-title">
              {item.title}
            </h3>
            <p className="about-case-summary">{item.summary}</p>
            <p className="about-case-meta">
              {item.company}・{item.role}・{item.period}
            </p>
            <div className="article about-prose about-case-body" dangerouslySetInnerHTML={{ __html: item.content }} />
            {item.links.length > 0 && (
              <ul className="about-case-links">
                {item.links.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>

      <section className="about-section" aria-labelledby="about-facts">
        <h2 id="about-facts" className="about-h2">
          關鍵數據
        </h2>
        <dl className="about-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>
                {fact.href ? <Link href={fact.href}>{fact.value}</Link> : fact.value}
                {fact.unit && <span className="about-unit">{fact.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about-section" aria-labelledby="about-contact">
        <h2 id="about-contact" className="about-h2">
          聯絡
        </h2>
        <p className="about-contact-note">想找我聊聊，可以在這些地方找到我。</p>
        <ul className="about-contact">
          {socials.map((social) => (
            <li key={social.href}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
