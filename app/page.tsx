import type { Metadata } from "next";
import Link from "next/link";
import { TerminalIntro } from "@/components/terminal-intro";
import { jsonLdScriptProps, personJsonLd } from "@/lib/json-ld";
import { heroLines, jobs, latestWriting, offWork, WEB3_SINCE, writingStats, type HeroPart } from "@/lib/home-data";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-meta";
import { taipeiDate, unifiedWriting } from "@/lib/writing";
import { writingHeadline } from "@/lib/writing-display";
import sources from "@/content/writing-sources.json";

// Home only: OG/Twitter set in the root layout would override every child page's derived og:title
export const metadata: Metadata = {
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "Panda Zeng",
    locale: "zh_TW",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

const stats = writingStats(sources);
const latest = latestWriting(unifiedWriting());
const newest = [...latest.essays, ...latest.posts].map((item) => item.publishedAt).sort().at(-1);
const SOURCE_LABEL = { substack: "Substack", telegram: "Telegram", x: "X" } as const;

function Part({ part }: { part: HeroPart }) {
  switch (part.kind) {
    case "lead":
      return <span className="lead">{part.text}</span>;
    case "brief":
      return part.runs.map((run, i) =>
        run.unbroken ? (
          <span key={i} className="nb">
            {run.text}
          </span>
        ) : (
          run.text
        ),
      );
    case "key":
      return part.href ? (
        <Link className="key" href={part.href}>
          {part.text}
        </Link>
      ) : (
        <span className="key">{part.text}</span>
      );
    case "chip":
      return (
        <a className="chip" href={part.href} target="_blank" rel="noreferrer">
          {part.mark.kind === "logo" ? (
            <img className="mark" src={part.mark.src} alt="" aria-hidden="true" width={64} height={64} />
          ) : (
            <span className="mark" aria-hidden="true">
              {part.mark.text}
            </span>
          )}
          {part.label}
        </a>
      );
  }
}

function SectionHead({ n, title, aside, id }: { n: string; title: string; aside: string; id: string }) {
  return (
    <div className="sh">
      <span className="n">{n}</span>
      <h2 id={id}>{title}</h2>
      <span className="r">{aside}</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className="home page t1" lang="zh-Hant">
      <script {...jsonLdScriptProps(personJsonLd)} />
      <section className="hero" aria-label="Panda Zeng">
        {heroLines.map((line, i) => {
          const Line = i === 0 ? "h1" : "p";
          return (
            <Line key={i} className={line[0].kind === "brief" ? "brief" : "stmt"}>
              {line.map((part, j) => (
                <Part key={j} part={part} />
              ))}
            </Line>
          );
        })}
        <p className="stats">
          <b>{stats.shortPosts}</b> 則短貼<i>·</i>
          <b>{stats.essays}</b> 篇長文<i>·</i>Web3 <b>{WEB3_SINCE}</b> 至今
        </p>
      </section>

      <div className="split">
        <section className="sec work" aria-labelledby="h-work">
          <SectionHead n="01" title="工作" aside={`${jobs.length} 段經歷`} id="h-work" />
          <ul className="rows jobs">
            {jobs.map((job) => (
              <li key={`${job.company}-${job.role}`}>
                {job.href ? (
                  <a className="co" href={job.href} target="_blank" rel="noreferrer">
                    {job.company}
                    <i aria-hidden="true">↗</i>
                  </a>
                ) : (
                  <span className="co">{job.company}</span>
                )}
                <span className="ro">{job.role}</span>
                <time>{job.period}</time>
              </li>
            ))}
          </ul>
          <Link className="more" href="/cv/">
            看完整經歷 →
          </Link>
        </section>

        <section className="sec off" aria-labelledby="h-off">
          <SectionHead n="02" title="工作之外" aside={`${offWork.length} 件事`} id="h-off" />
          <ul className="rows offs">
            {offWork.map((item) => (
              <li key={item.title}>
                <b>{item.title}</b>
                <span>{item.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="sec writing" aria-labelledby="h-writing">
        <SectionHead n="03" title="寫作" aside={newest ? `最新 ${taipeiDate(newest)}` : ""} id="h-writing" />
        <div className="wr">
          <div className="essays">
            <div className="ch">
              <h3>文章</h3>
              <Link href="/substack/">全部 →</Link>
            </div>
            <ol>
              {latest.essays.map((item, i) => (
                <li key={item.id}>
                  <span className="i">{String(i + 1).padStart(2, "0")}</span>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    <span className="t">{item.title}</span>
                    {item.description && <span className="d">{item.description}</span>}
                    <time dateTime={taipeiDate(item.publishedAt)}>
                      {taipeiDate(item.publishedAt)} · {SOURCE_LABEL[item.source]}
                    </time>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <div className="posts">
            <div className="ch">
              <h3>隨口說</h3>
              <Link href="/writing/">全部 →</Link>
            </div>
            <ol>
              {latest.posts.map((item) => (
                <li key={item.id}>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    <span className="m">
                      <time dateTime={taipeiDate(item.publishedAt)}>{taipeiDate(item.publishedAt)}</time>
                      <em>{SOURCE_LABEL[item.source]}</em>
                    </span>
                    <span className="p">{writingHeadline(item)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <TerminalIntro />
    </div>
  );
}
