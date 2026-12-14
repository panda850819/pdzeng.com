import type { Metadata } from "next";
import { feedPages } from "@/lib/writing-feed-pages";
import { WritingList } from "@/components/writing-list";

const title = "隨口說";
const linkClass = "text-ink underline decoration-line underline-offset-4";
const description = "Panda Zeng 在 Telegram 和 X 上的短貼，連回原文。";

export const metadata: Metadata = { title, description };

export default function WritingPage() {
  const pages = feedPages();

  return (
    <div className="page page-read" lang="zh-Hant">
      <h1 className="display-tracking font-display text-4xl font-semibold">隨口說</h1>
      <p className="mt-3 max-w-xl text-muted">
        Telegram{" "}
        <a className={linkClass} href="https://t.me/pdzeng_talk" target="_blank" rel="noreferrer">
          @pdzeng_talk
        </a>{" "}
        和 X{" "}
        <a className={linkClass} href="https://x.com/pdzeng" target="_blank" rel="noreferrer">
          @pdzeng
        </a>{" "}
        上隨手寫下的短貼，每則連回原文。
      </p>
      <WritingList firstPage={pages[0] ?? []} pageCount={pages.length} />
    </div>
  );
}
