import type { Metadata } from "next";
import Link from "next/link";
import { now, nowUpdated } from "@/lib/now-data";

export const metadata: Metadata = {
  title: "現在",
  description: "Panda Zeng 最近在做的事：找下一份工作、減脂與跑步、英文、AI 團隊與投資。",
};

export default function NowPage() {
  return (
    <div className="page page-read" lang="zh-Hant">
      <h1 className="page-title font-display text-4xl font-semibold">
        現在
        <span className="page-tagline">我最近在做的事</span>
      </h1>
      <p className="now-updated tabular-nums">{`更新於 ${nowUpdated}`}</p>

      <ul className="now-list">
        {now.map((n) => (
          <li key={n.title}>
            <h2 className="now-item">{n.title}</h2>
            <p>
              {n.detail}
              {n.link && (
                <>
                  {" "}
                  <Link href={n.link.href}>{n.link.label} →</Link>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
