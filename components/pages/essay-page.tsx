import Link from "next/link";
import { EssayToc } from "@/components/essay-toc";
import { ExtLink } from "@/components/ext-link";
import { Icon } from "@/components/icon";
import { BLOG_FEED, SUBSTACK_FEED, neighboursOf, type Essay } from "@/lib/essays";
import { SUBSTACK_SUBSCRIBE } from "@/lib/site-links";
import { blogPostingJsonLd, jsonLdScriptProps } from "@/lib/json-ld";
import { taipeiDate } from "@/lib/writing";

const dotted = (iso: string) => taipeiDate(iso).replaceAll("-", ".");

const SUBSCRIBE_OPTIONS = [
  { href: SUBSTACK_SUBSCRIBE, label: "Email 訂閱", note: "新文章寄到信箱（Substack）" },
  { href: SUBSTACK_FEED, label: "Substack RSS", note: "只有長文" },
  { href: BLOG_FEED, label: "部落格 RSS", note: "pdzeng.com 的文章" },
] as const;

function PagerLink({ essay, rel, label }: { essay: Essay; rel: "prev" | "next"; label: string }) {
  return (
    <Link className={`essay-pager-link is-${rel}`} href={essay.path} rel={rel}>
      <span className="essay-pager-dir">{label}</span>
      <span className="essay-pager-title">{essay.title}</span>
    </Link>
  );
}

export function EssayPage({ essay }: { essay: Essay }) {
  const { older, newer } = neighboursOf(essay.slug);
  return (
    <article className={`page page-read essay${essay.toc.length > 0 ? " has-toc" : ""}`} lang="zh-Hant">
      <script {...jsonLdScriptProps(blogPostingJsonLd(essay))} />
      <header className="essay-head">
        <Link className="essay-back" href="/substack/">
          <Icon name="arrow-left" />
          文章
        </Link>
        <h1 className="display-tracking essay-title">{essay.title}</h1>
        <p className="essay-meta">
          <time dateTime={essay.publishedAt}>{dotted(essay.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>熊貓隨口說</span>
        </p>
      </header>
      <EssayToc items={essay.toc} />
      <div className="article essay-body" dangerouslySetInnerHTML={{ __html: essay.html }} />
      <footer className="essay-foot">
        <p className="essay-origin">
          首發於 Substack →{" "}
          <ExtLink href={essay.substackUrl} arrow>
            在 Substack 讀原文
          </ExtLink>
        </p>
        <section className="essay-subscribe" aria-labelledby="essay-subscribe-title">
          <h2 id="essay-subscribe-title">訂閱新文章</h2>
          <ul>
            {SUBSCRIBE_OPTIONS.map((option) => (
              <li key={option.href}>
                <ExtLink href={option.href} arrow>
                  {option.label}
                </ExtLink>
                <span>{option.note}</span>
              </li>
            ))}
          </ul>
        </section>
        {(older || newer) && (
          <nav className="essay-pager" aria-label="上一篇／下一篇">
            {older && <PagerLink essay={older} rel="prev" label="上一篇" />}
            {newer && <PagerLink essay={newer} rel="next" label="下一篇" />}
          </nav>
        )}
      </footer>
    </article>
  );
}
