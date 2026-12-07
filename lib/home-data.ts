import { allProjects } from "@/lib/content";
import { isMurmurTalk, type UnifiedWritingItem } from "@/lib/writing";

export type Job = {
  company: string;
  href?: string;
  role: string;
  period: string;
};

export type OffWork = {
  title: string;
  detail: string;
};

export const jobs: Job[] = [
  { company: "Yei Finance", href: "http://yei.finance/", role: "Ops Manager", period: "2026" },
  { company: "TONX", href: "https://tonx.ai/", role: "People & Ops Lead", period: "2025" },
  { company: "TONX", href: "https://tonx.ai/", role: "Operations", period: "2023–2025" },
  { company: "發動科技 FDC", role: "COO", period: "2022–2023" },
  { company: "WOO Network", href: "https://woo.org/", role: "Marketing Associate", period: "2021–2022" },
  { company: "WalkinCat", href: "http://instagram.com/walkincat2020", role: "Co-Founder", period: "2020–" },
  { company: "YuStar", role: "Full-Stack Engineer", period: "2018–2020" },
];

export const offWork: OffWork[] = [
  { title: "跑步", detail: "一週一次長距離、一次 tempo 或間歇，再加 1–2 天 zone 2" },
  { title: "重訓", detail: "一週兩練，2026 年 9 月開始規律訓練" },
  { title: "AI", detail: "用 Grok Bot 依 function 處理個人事務：Mail Ops、PR Ops" },
  { title: "投資", detail: "寫給自己的筆記：長期持有、複利，也研究 DeFi 收益" },
];

// The hero sentence: lead words in the soft ink, keys in full ink, chips as raised pills.
export type HeroPart =
  | { kind: "lead"; text: string }
  | { kind: "key"; text: string; href?: string }
  | { kind: "chip"; label: string; href: string; mark: string };

const jobChip = (company: string): HeroPart => {
  const href = jobs.find((job) => job.company === company)?.href;
  if (!href) throw new Error(`hero chip ${company} has no link in jobs`);
  return { kind: "chip", label: company, href, mark: company[0] };
};

const projectChip = (title: string): HeroPart => {
  const project = allProjects.find((p) => p.title === title);
  if (!project?.url) throw new Error(`hero chip ${title} has no project url`);
  return { kind: "chip", label: title, href: project.url, mark: title[0] };
};

export const heroLines: HeroPart[][] = [
  [{ kind: "key", text: "Panda，用 AI 幫公司成長的 Operator。" }],
  [{ kind: "lead", text: "待過" }, jobChip("TONX"), jobChip("Yei Finance"), jobChip("WOO Network")],
  [
    { kind: "lead", text: "平常寫" },
    { kind: "key", text: "隨口說", href: "/writing/" },
    { kind: "lead", text: "和" },
    { kind: "key", text: "Substack", href: "/substack/" },
    { kind: "lead", text: "，也做開源" },
    projectChip("Murmur"),
  ],
];

export const WEB3_SINCE = 2018;

type SourceCounts = { telegram: readonly unknown[]; x: readonly unknown[]; substack: readonly unknown[] };

// 短貼 are Telegram plus X, 長文 are Substack essays, counted straight from the synced snapshot.
export const writingStats = (sources: SourceCounts) => ({
  shortPosts: sources.telegram.length + sources.x.length,
  essays: sources.substack.length,
});

// `items` arrives newest first (unifiedWriting), so the latest of each kind is a prefix.
export const latestWriting = (items: UnifiedWritingItem[]) => ({
  essays: items.filter((item) => item.source === "substack").slice(0, 3),
  posts: items.filter(isMurmurTalk).slice(0, 4),
});
