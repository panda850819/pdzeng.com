import { companies, companyUrl, type CompanyName } from "@/lib/companies";
import { allProjects } from "@/lib/content";
import { experience } from "@/lib/cv-data";
import type { Locale } from "@/lib/i18n";
import { isMurmurTalk, type UnifiedWritingItem } from "@/lib/writing";
import { writingHeadline } from "@/lib/writing-display";

type JobEntry = {
  company: CompanyName;
  logo?: string;
  role: string;
};

export type Job = JobEntry & { href?: string; period: string };

export type OffWork = {
  title: string;
  detail: string;
};

const jobEntries: JobEntry[] = [
  { company: "Yei Finance", logo: "/logos/yei-finance.png", role: "Ops Manager" },
  { company: "TONX", logo: "/logos/tonx.png", role: "People & Ops Lead" },
  { company: "TONX", logo: "/logos/tonx.png", role: "Operations" },
  { company: "發動科技 FDC", role: "COO" },
  { company: "WOO Network", logo: "/logos/woo-network.png", role: "Marketing Associate" },
  { company: "WalkinCat", role: "Co-Founder" },
  { company: "YuStar", role: "Full-Stack Engineer" },
];

const sameCompany = (a: CompanyName, b: CompanyName) =>
  a === b || companies.some((c) => (c.names as readonly string[]).includes(a) && (c.names as readonly string[]).includes(b));

const shortPeriod = (period: string) => {
  const [start, end] = period.split(" – ");
  const [y1, m1] = start.split("/");
  if (!/^\d{4}\/\d{2}/.test(end)) return `${y1}–`;
  const [y2, m2] = end.split("/");
  return y1 === y2 ? `${y1}.${m1}–${m2}` : `${y1}–${y2}`;
};

const periodOf = (job: JobEntry) => {
  const role = experience.find((r) => r.role === job.role && sameCompany(r.company, job.company));
  if (!role) throw new Error(`home job ${job.company} · ${job.role} is not in cv-data`);
  return shortPeriod(role.period);
};

export const jobs: Job[] = jobEntries.map((job) => ({ ...job, period: periodOf(job), href: companyUrl(job.company) }));

export const offWorkByLocale: Record<Locale, OffWork[]> = {
  zh: [
    { title: "跑步", detail: "一週一次長距離、一次 tempo 或間歇，再加 1–2 天 zone 2" },
    { title: "重訓", detail: "一週兩練，2026 年 9 月開始規律訓練" },
    { title: "AI", detail: "用 Grok Bot 依 function 處理個人事務：Mail Ops、PR Ops" },
    { title: "投資", detail: "寫給自己的筆記：長期持有、複利，也研究 DeFi 收益" },
  ],
  en: [
    { title: "Running", detail: "One long run and one tempo or interval session a week, plus 1–2 days of zone 2" },
    { title: "Lifting", detail: "Twice a week, on a regular plan since September 2026" },
    { title: "AI", detail: "Grok Bot agents split by function for personal admin: Mail Ops, PR Ops" },
    { title: "Investing", detail: "Notes to myself: hold for the long term, let it compound, and study DeFi yield" },
  ],
};

export const AVAILABILITY_UPDATED = "2026-12-24";

export const AVAILABILITY: Record<Locale, { text: string; lead: string; call: string; tail: string; how: string; updated: string }> = {
  zh: {
    text: "目前開放：營運與 AI 導入，全職、兼職、顧問都可以談。",
    how: "合作方式 →",
    updated: "更新於 ",
    lead: "歡迎任何合作機會，",
    call: "預約聊聊",
    tail: "。",
  },
  en: {
    text: "Open now to full-time, part-time or advisory work in operations and AI adoption.",
    how: "Work with me →",
    updated: "Updated ",
    lead: "I welcome any opportunity to work together: ",
    call: "book a call",
    tail: ".",
  },
};

type ChipMark = { kind: "logo"; src: string } | { kind: "letter"; text: string };

export type HeroPart =
  | { kind: "lead"; text: string }
  | { kind: "key"; text: string; href?: string }
  | { kind: "chip"; label: string; href: string; mark: ChipMark };

const jobChip = (company: CompanyName): HeroPart => {
  const job = jobs.find((j) => j.company === company);
  if (!job?.href) throw new Error(`hero chip ${company} has no url in companies`);
  if (!job.logo) throw new Error(`hero chip ${company} has no logo in jobs`);
  return { kind: "chip", label: company, href: job.href, mark: { kind: "logo", src: job.logo } };
};

const projectChip = (title: string): HeroPart => {
  const project = allProjects.find((p) => p.title === title);
  if (!project?.url) throw new Error(`hero chip ${title} has no project url`);
  return { kind: "chip", label: title, href: project.url, mark: { kind: "letter", text: title[0] } };
};

export const heroLinesByLocale: Record<Locale, HeroPart[][]> = {
  zh: [
    [{ kind: "key", text: "Panda Zeng，用 AI 幫公司成長的 Operator。" }],
    [{ kind: "lead", text: "待過" }, jobChip("TONX"), jobChip("Yei Finance"), jobChip("WOO Network")],
    [
      { kind: "lead", text: "平常寫" },
      { kind: "key", text: "Substack", href: "/substack/" },
      { kind: "lead", text: "和" },
      { kind: "key", text: "隨口說", href: "/writing/" },
      { kind: "lead", text: "，也做過開源" },
      projectChip("Murmur"),
    ],
  ],
  en: [
    [{ kind: "key", text: "Panda Zeng, an operator who uses AI to help companies grow." }],
    [{ kind: "lead", text: "Worked at " }, jobChip("TONX"), jobChip("Yei Finance"), jobChip("WOO Network")],
    [
      { kind: "lead", text: "Writes on " },
      { kind: "key", text: "Substack", href: "/en/substack/" },
      { kind: "lead", text: " and in " },
      { kind: "key", text: "short notes", href: "/en/writing/" },
      { kind: "lead", text: ", and built the open-source " },
      projectChip("Murmur"),
    ],
  ],
};


export const WEB3_SINCE = 2018;

type SourceCounts = { telegram: readonly unknown[]; substack: readonly unknown[] };

export const writingStats = (sources: SourceCounts) => ({
  shortPosts: sources.telegram.length,
  essays: sources.substack.length,
});

const MIN_HEADLINE = 8;
const readsAsHeadline = (item: UnifiedWritingItem) => {
  const headline = writingHeadline(item).trim();
  const bareLink = /^https?:\/\//.test(headline) || /^[\w-]+(\.[\w-]+)+$/.test(headline);
  return headline.length >= MIN_HEADLINE && !bareLink;
};

export const latestWriting = (items: UnifiedWritingItem[]) => ({
  essays: items.filter((item) => item.source === "substack").slice(0, 3),
  posts: items.filter(isMurmurTalk).filter(readsAsHeadline).slice(0, 3),
});

export const caseResultBySlug: Record<string, Record<Locale, string>> = {
  "tonx-ops-from-zero": { zh: "團隊 10 → 50 人", en: "Team 10 → 50" },
  "yei-ops-with-ai": { zh: "月結預計 2 週 → 3–5 天", en: "Month-end close: planned 2 weeks → 3–5 days" },
};
