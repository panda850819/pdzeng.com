import type { Metadata } from "next";
import { UsesCabinet } from "@/components/uses-cabinet";
import { usesSections, usesUpdated } from "@/lib/uses-data";

export const metadata: Metadata = {
  title: "Uses",
  description: "Panda Zeng 實際在用的服務與工具：基礎設施、開發、AI 團隊與日常工具，每一項用來做什麼。",
  alternates: { canonical: "/uses/" },
};

export default function UsesPage() {
  return (
    <div className="uses-page mx-auto w-full max-w-6xl px-6" lang="zh">
      <header className="max-w-2xl">
        <h1 className="display-tracking font-display text-4xl font-semibold" lang="en">
          Uses
        </h1>
        <p className="mt-4 text-muted">我實際在用的服務與工具。每格抽屜放一樣東西，拉開就看到它負責什麼。</p>
        <p className="mt-2 text-sm text-faint tabular-nums">{`更新於 ${usesUpdated}`}</p>
      </header>
      <UsesCabinet sections={usesSections} />
    </div>
  );
}
