import { companyUrl, type CompanyName } from "@/lib/companies";
import { allProjects } from "@/lib/content";
import { isMurmurTalk, type UnifiedWritingItem } from "@/lib/writing";

type JobEntry = {
  company: CompanyName;
  logo?: string;
  role: string;
  period: string;
};

export type Job = JobEntry & { href?: string };

export type OffWork = {
  title: string;
  detail: string;
};

const jobEntries: JobEntry[] = [
  { company: "Yei Finance", logo: "/logos/yei-finance.png", role: "Ops Manager", period: "2026" },
  { company: "TONX", logo: "/logos/tonx.png", role: "People & Ops Lead", period: "2025" },
  { company: "TONX", logo: "/logos/tonx.png", role: "Operations", period: "2023–2025" },
  { company: "發動科技 FDC", role: "COO", period: "2022–2023" },
  { company: "WOO Network", logo: "/logos/woo-network.png", role: "Marketing Associate", period: "2021–2022" },
  { company: "WalkinCat", role: "Co-Founder", period: "2020–" },
  { company: "YuStar", role: "Full-Stack Engineer", period: "2018–2020" },
];

export const jobs: Job[] = jobEntries.map((job) => ({ ...job, href: companyUrl(job.company) }));

export const offWork: OffWork[] = [
  { title: "跑步", detail: "一週一次長距離、一次 tempo 或間歇，再加 1–2 天 zone 2" },
  { title: "重訓", detail: "一週兩練，2026 年 9 月開始規律訓練" },
  { title: "AI", detail: "用 Grok Bot 依 function 處理個人事務：Mail Ops、PR Ops" },
  { title: "投資", detail: "寫給自己的筆記：長期持有、複利，也研究 DeFi 收益" },
];

/** A run of the hero brief; `unbroken` runs (names, amounts, counts with their unit) never wrap mid-run. */
export type BriefRun = { text: string; unbroken: boolean };

type ChipMark = { kind: "logo"; src: string } | { kind: "letter"; text: string };

export type HeroPart =
  | { kind: "lead"; text: string }
  | { kind: "brief"; text: string; runs: BriefRun[] }
  | { kind: "key"; text: string; href?: string }
  | { kind: "chip"; label: string; href: string; mark: ChipMark };

const jobChip = (company: CompanyName): HeroPart => {
  const job = jobs.find((j) => j.company === company);
  if (!job?.href) throw new Error(`hero chip ${company} has no url in companies`);
  if (!job.logo) throw new Error(`hero chip ${company} has no logo in jobs`);
  return { kind: "chip", label: company, href: job.href, mark: { kind: "logo", src: job.logo } };
};

const briefPart = (text: string, unbroken: string[]): HeroPart => {
  const missing = unbroken.filter((term) => !text.includes(term));
  if (missing.length) throw new Error(`hero brief has no ${missing.join(", ")}`);
  const pattern = new RegExp(`(${unbroken.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  const runs = text
    .split(pattern)
    .filter(Boolean)
    .map((run) => ({ text: run, unbroken: unbroken.includes(run) }));
  return { kind: "brief", text, runs };
};

const projectChip = (title: string): HeroPart => {
  const project = allProjects.find((p) => p.title === title);
  if (!project?.url) throw new Error(`hero chip ${title} has no project url`);
  return { kind: "chip", label: title, href: project.url, mark: { kind: "letter", text: title[0] } };
};

export const heroLines: HeroPart[][] = [
  [{ kind: "key", text: "Panda Zeng，用 AI 幫公司成長的 Operator。" }],
  [
    briefPart(
      "在新創從零建營運與人資：在 TONX 把團隊從 10 人帶到 50 人，負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週；在 Yei Finance 帶 2 位成員用 AI 跑月結和招募，月結從預計 2 週縮到 3–5 天。",
      ["TONX", "10 人", "50 人", "US$22.5M", "2 個月", "3 週", "Yei Finance", "2 位", "AI", "2 週", "3–5 天"],
    ),
  ],
  [{ kind: "lead", text: "待過" }, jobChip("TONX"), jobChip("Yei Finance"), jobChip("WOO Network")],
  [
    { kind: "lead", text: "平常寫" },
    { kind: "key", text: "隨口說", href: "/writing/" },
    { kind: "lead", text: "和" },
    { kind: "key", text: "Substack", href: "/substack/" },
    { kind: "lead", text: "，也做過開源" },
    projectChip("Murmur"),
  ],
];

export const WEB3_SINCE = 2018;

type SourceCounts = { telegram: readonly unknown[]; x: readonly unknown[]; substack: readonly unknown[] };

export const writingStats = (sources: SourceCounts) => ({
  shortPosts: sources.telegram.length + sources.x.length,
  essays: sources.substack.length,
});

export const latestWriting = (items: UnifiedWritingItem[]) => ({
  essays: items.filter((item) => item.source === "substack").slice(0, 3),
  posts: items.filter(isMurmurTalk).slice(0, 4),
});
