import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { taipeiDate, unifiedWriting } from "@/lib/writing";

export const metadata: Metadata = {
  title: "熊貓隨口說",
  description: "Panda Zeng 在 Substack 寫的「熊貓隨口說」，從新到舊排列。",
};

const dotted = (iso: string) => iso.replaceAll("-", ".");

const essays = unifiedWriting()
  .filter((item) => item.source === "substack")
  .map((item) => ({ ...item, date: taipeiDate(item.publishedAt) }));

export default function SubstackPage() {
  return (
    <div className="page" lang="zh-Hant">
      <header className="art-head">
        <h1 className="page-title art-title">
          <span className="art-title-line">
            <span>文章</span>
          </span>
          <span className="page-tagline art-sub">寫在 Substack 的長文，關於工作、管理與 AI。</span>
        </h1>
        <div className="art-aside">
          <p className="art-stat">
            {`${essays.length} 篇`}
            <br />
            {`最新 ${dotted(essays[0]?.date ?? "")}`}
          </p>
          <a className="art-subscribe" href="https://pdzeng.substack.com/" target="_blank" rel="noreferrer">
            到 Substack 訂閱 →
          </a>
        </div>
      </header>
      <ol className="art-list">
        {essays.map((post, i) => (
          <li key={post.url} style={{ "--i": Math.min(i, 7) } as CSSProperties}>
            <a className="art-row" href={post.url} target="_blank" rel="noreferrer">
              <span className="art-no" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="art-main">
                <span className="art-name">{post.title}</span>
                {post.description && <span className="art-desc">{post.description}</span>}
                <time className="art-date" dateTime={post.date}>
                  {dotted(post.date)}
                </time>
              </span>
              <svg className="art-arrow" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
