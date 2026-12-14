import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: null } };

export default function NotFound() {
  return (
    <div className="page nf" lang="zh-Hant">
      <p className="nf-code">404</p>
      <h1 className="page-title font-display text-2xl font-bold">
        這一頁不在這裡
        <span className="page-tagline" lang="en">
          This page has moved or never existed.
        </span>
      </h1>
      <p className="nf-note">可能是網址打錯，或頁面已經搬家。從首頁或文章重新找起。</p>
      <div className="nf-actions">
        <Link className="cta" href="/">
          回首頁
        </Link>
        <Link className="cta cta-ghost" href="/substack/">
          到文章找找
        </Link>
        <Link className="nf-en" href="/en/" hrefLang="en" lang="en">
          English home →
        </Link>
      </div>
    </div>
  );
}
