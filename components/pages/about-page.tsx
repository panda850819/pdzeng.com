import Link from "next/link";
import { ExtLink } from "@/components/ext-link";
import { aboutFacts } from "@/lib/about-data";
import { companyUrl } from "@/lib/companies";
import { aboutCases, aboutCasesEn } from "@/lib/content";
import { jobs } from "@/lib/home-data";
import { HTML_LANG, localize, copy, type Locale } from "@/lib/i18n";
import { aboutPersonJsonLd, jsonLdScriptProps } from "@/lib/json-ld";
import { email, socials } from "@/lib/site-links";
import { POSITIONING, POSITIONING_EN } from "@/lib/site-meta";
import sources from "@/content/writing-sources.json";

function ProseZh() {
  const walkincat = companyUrl("WalkinCat")!;
  return (
    <div className="article about-prose" lang="zh-Hant">
      <p className="about-lead">
        我是 Panda。我做公司營運，大到營運方針，小到公司裡大大小小的文書。對我來說，營運就是讓公司的人朝著正確的方向，透過觀察大小事件，一步步累積、一步步解決。
      </p>
      <h2 className="about-h3">從工程走進 Web3</h2>
      <p>
        我是資管出身，第一份工作是全端工程師，幫人力仲介公司做系統，讓上傳資料、下載資料到追蹤媒合狀態，都能在網頁上完成。
      </p>
      <p>
        碩士念到一半，我決定不把時間花在論文上，回北部學區塊鏈，一邊經營社群一邊投資。2018 年進入 Web3，之後一直待在這個產業；2020 年也和朋友一起創立了 <ExtLink href={walkincat}>WalkinCat</ExtLink>，寫 AI、生產力與 Web3，目前還在經營，只是更新得比較慢。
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
        8 月底離開 Yei，剛好遇上 30 歲的關口。這幾年的時間大多給了工作和 AI，這段時間我把健康和運動的習慣建立起來，也繼續用 AI 做自己的工具。現在正在找下一個團隊，想做營運、人資，以及把 AI 帶進日常工作。最近在做什麼寫在 <Link href="/now/">Now</Link>，筆記和文章在<Link href="/substack/">寫作</Link>。
      </p>
    </div>
  );
}

function ProseEn() {
  const walkincat = companyUrl("WalkinCat")!;
  return (
    <div className="article about-prose" lang="en">
      <p className="about-lead">
        I&apos;m Panda: Panda Zeng, also written Panda Tseng. I run company operations, from the operating plan down to the day-to-day paperwork. To me, operations means keeping everyone pointed in the right direction, noticing the big and small things as they happen, and building up and solving them step by step.
      </p>
      <h2 className="about-h3">From engineering into Web3</h2>
      <p>
        I studied information management, and my first job was as a full-stack engineer, building a system for staffing agencies so that uploading and downloading records and tracking placements could all happen on the web.
      </p>
      <p>
        Halfway through a master&apos;s degree, I decided not to spend my time on a thesis and moved back north to learn blockchain, running a community and investing on the side. I entered Web3 in 2018 and have stayed in the industry since. In 2020 I also co-founded{" "}
        <ExtLink href={walkincat} locale="en">
          WalkinCat
        </ExtLink>{" "}
        with friends, writing about AI, productivity and Web3; it is still running, at a slower pace.
      </p>

      <h2 className="about-h3">Operations all the way</h2>
      <p>
        Running a community led to working with WOO Network, where I later joined to do go-to-market, starting from community and KOLs. Then a close friend asked me to co-found a company. I was the only operations person at 發動科技 FDC, handling payroll, clients and HR, and that is where my operations work began.
      </p>
      <p>
        At TONX, the company raised new funding and entered a growth phase. I spent much of my time hiring, brought in the first core engineers and product managers, and the team grew from 10 to 50 people. Later my cat Pangpang fell ill, and I left TONX to stay with Pangpang through the end.
      </p>
      <p>
        I then joined Yei Finance as Ops Manager, helping the team build its workflows and coaching two teammates in Finance Ops and HR Ops to work with AI, taking them from zero to running month-end close and recruiting on their own.
      </p>

      <h2 className="about-h3">Now</h2>
      <p>
        I left Yei at the end of August, right as I turned 30. Most of the past few years went to work and AI, so I took some time to build habits around health and exercise, and kept making my own tools with AI. I&apos;m now looking for my next team, working on operations, people, and bringing AI into everyday work. What I&apos;m up to lives on <Link href="/en/now/">Now</Link>, and my notes and essays are under <Link href="/en/substack/">Writing</Link>.
      </p>
    </div>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const t = copy[locale].about;
  const cases = locale === "en" ? aboutCasesEn : aboutCases;
  const facts = aboutFacts(sources, locale);
  return (
    <div className="page page-read" lang={HTML_LANG[locale]}>
      <script {...jsonLdScriptProps(aboutPersonJsonLd(aboutCases))} />
      <h1 className="page-title font-display text-2xl font-bold">
        {t.title}
        <span className="page-tagline">{locale === "en" ? POSITIONING_EN : POSITIONING}</span>
      </h1>
      <p className="about-cv">
        <Link className="cta cta-ghost" href={localize("/cv/", locale)}>
          {t.cv}
        </Link>
        <span>{t.cvNote}</span>
      </p>

      <div className="about-body">
        {locale === "en" ? <ProseEn /> : <ProseZh />}

        <section className="about-career" aria-labelledby="about-career">
          <h2 id="about-career" className="about-h2">
            {t.career}
          </h2>
          <ol className="about-timeline">
            {jobs.map((job) => (
              <li key={`${job.company}-${job.role}`}>
                <time>{job.period}</time>
                {job.href ? (
                  <ExtLink className="about-co" href={job.href} locale={locale}>
                    {job.company}
                  </ExtLink>
                ) : (
                  <span className="about-co">{job.company}</span>
                )}
                <span className="about-role">{job.role}</span>
              </li>
            ))}
          </ol>
          <Link className="about-more" href={localize("/cv/", locale)}>
            {t.careerMore}
          </Link>
        </section>
      </div>

      <section id="cases" className="about-section about-cases" aria-labelledby="about-cases">
        <h2 id="about-cases" className="about-h2">
          {t.cases}
        </h2>
        {cases.map((item) => (
          <article key={item.slug} id={item.slug} className="about-case" lang={HTML_LANG[locale]} aria-labelledby={`${item.slug}-title`}>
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
                    <ExtLink href={link.url} locale={locale}>
                      {link.label}
                    </ExtLink>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>

      <section className="about-section" aria-labelledby="about-facts">
        <h2 id="about-facts" className="about-h2">
          {t.facts}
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
          {t.contact}
        </h2>
        <p className="about-contact-note">{t.contactNote}</p>
        <ul className="about-contact">
          {socials.map((social) => (
            <li key={social.href}>
              <ExtLink href={social.href} locale={locale} me>
                {social.label}
              </ExtLink>
            </li>
          ))}
          <li>
            <a href={email.href}>{email.label}</a>
          </li>
        </ul>
      </section>
    </div>
  );
}
