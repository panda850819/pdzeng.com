import Link from "next/link";
import { ExtLink } from "@/components/ext-link";
import { TerminalIntro } from "@/components/terminal-intro";
import { HTML_LANG, localize, copy, ui, type Locale } from "@/lib/i18n";
import { jsonLdScriptProps, personJsonLd } from "@/lib/json-ld";
import {
  AVAILABILITY,
  heroLinesByLocale,
  jobs,
  latestWriting,
  offWorkByLocale,
  WEB3_SINCE,
  writingStats,
  type HeroPart,
} from "@/lib/home-data";
import { meetingHref } from "@/lib/site-links";
import { taipeiDate, unifiedWriting } from "@/lib/writing";
import { writingHeadline } from "@/lib/writing-display";
import sources from "@/content/writing-sources.json";

const stats = writingStats(sources);
const latest = latestWriting(unifiedWriting());
const newest = [...latest.essays, ...latest.posts].map((item) => item.publishedAt).sort().at(-1);
const SOURCE_LABEL = { substack: "Substack", telegram: "Telegram", x: "X" } as const;

function Part({ part, locale }: { part: HeroPart; locale: Locale }) {
  switch (part.kind) {
    case "lead":
      return <span className="lead">{part.text}</span>;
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
        <ExtLink className="chip" href={part.href} locale={locale}>
          {part.mark.kind === "logo" ? (
            <img className="mark" src={part.mark.src} alt="" aria-hidden="true" width={64} height={64} fetchPriority="low" />
          ) : (
            <span className="mark" aria-hidden="true">
              {part.mark.text}
            </span>
          )}
          {part.label}
        </ExtLink>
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

export function HomePage({ locale }: { locale: Locale }) {
  const t = copy[locale].home;
  const { essays, posts } = ui[locale];
  const offWork = offWorkByLocale[locale];
  return (
    <div className="home page t1" lang={HTML_LANG[locale]}>
      <script {...jsonLdScriptProps(personJsonLd)} />
      <section className="hero" aria-label="Panda Zeng">
        {heroLinesByLocale[locale].map((line, i) => {
          const Line = i === 0 ? "h1" : "p";
          return (
            <Line key={i} className="stmt">
              {line.map((part, j) => (
                <Part key={j} part={part} locale={locale} />
              ))}
            </Line>
          );
        })}
        <p className="stats">
          <b>{stats.shortPosts}</b>
          {t.shortPosts}
          <i>·</i>
          <b>{stats.essays}</b>
          {t.essaysCount}
          <i>·</i>
          {t.web3[0]}
          <b>{WEB3_SINCE}</b>
          {t.web3[1]}
        </p>
      </section>

      <section className="status t2" data-hdr aria-label={t.status}>
        <p>
          <span className="status-main">
            <span className="pulse" aria-hidden="true" />
            {AVAILABILITY[locale].text}
          </span>
          {AVAILABILITY[locale].lead}
          <ExtLink className="status-link" href={meetingHref} locale={locale}>
            {AVAILABILITY[locale].call}
          </ExtLink>
          {AVAILABILITY[locale].tail}
        </p>
      </section>

      <div className="split">
        <section className="sec work" aria-labelledby="h-work">
          <SectionHead n="01" title={t.work} aside={`${jobs.length}${t.workAside}`} id="h-work" />
          <ul className="rows jobs">
            {jobs.map((job) => (
              <li key={`${job.company}-${job.role}`}>
                {job.href ? (
                  <ExtLink className="co" href={job.href} locale={locale} arrow>
                    {job.company}
                  </ExtLink>
                ) : (
                  <span className="co">{job.company}</span>
                )}
                <span className="ro">{job.role}</span>
                <time>{job.period}</time>
              </li>
            ))}
          </ul>
          <Link className="more" href={localize("/cv/", locale)}>
            {t.cv}
          </Link>
        </section>

        <section className="sec off" aria-labelledby="h-off">
          <SectionHead n="02" title={t.off} aside={`${offWork.length}${t.offAside}`} id="h-off" />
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
        <SectionHead n="03" title={t.writing} aside={newest ? `${t.latest} ${taipeiDate(newest)}` : ""} id="h-writing" />
        <div className="wr">
          <div className="essays">
            <div className="ch">
              <h3>{essays}</h3>
              <Link href={localize("/substack/", locale)}>{t.all}</Link>
            </div>
            <ol>
              {latest.essays.map((item, i) => (
                <li key={item.id}>
                  <span className="i">{String(i + 1).padStart(2, "0")}</span>
                  <ExtLink href={item.url} locale={locale}>
                    <span className="t" lang="zh-Hant">
                      {item.title}
                    </span>
                    {item.description && (
                      <span className="d" lang="zh-Hant">
                        {item.description}
                      </span>
                    )}
                    <time dateTime={taipeiDate(item.publishedAt)}>
                      {taipeiDate(item.publishedAt)} · {SOURCE_LABEL[item.source]}
                    </time>
                  </ExtLink>
                </li>
              ))}
            </ol>
          </div>
          <div className="posts">
            <div className="ch">
              <h3>{posts}</h3>
              <Link href={localize("/writing/", locale)}>{t.all}</Link>
            </div>
            <ol>
              {latest.posts.map((item) => (
                <li key={item.id}>
                  <ExtLink href={item.url} locale={locale}>
                    <span className="m">
                      <time dateTime={taipeiDate(item.publishedAt)}>{taipeiDate(item.publishedAt)}</time>
                      <em>{SOURCE_LABEL[item.source]}</em>
                    </span>
                    <span className="p" lang="zh-Hant">
                      {writingHeadline(item)}
                    </span>
                  </ExtLink>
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
