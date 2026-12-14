import { companies, companyUrl, type CompanyName } from "@/lib/companies";
import { allProjects } from "@/lib/content";
import { experience } from "@/lib/cv-data";
import type { Locale } from "@/lib/i18n";
import { isMurmurTalk, type UnifiedWritingItem } from "@/lib/writing";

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

export const AVAILABILITY: Record<Locale, { text: string; lead: string; call: string; tail: string }> = {
  zh: {
    text: "2026 年 9 月起開放：營運與 AI 導入的全職或顧問合作。",
    lead: "其他合作或想法也歡迎",
    call: "約個 Call 聊聊",
    tail: "。",
  },
  en: {
    text: "Open since September 2026 to full-time or advisory work in operations and AI adoption.",
    lead: "Any other kind of collaboration or idea is welcome too: ",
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

type SourceCounts = { telegram: readonly unknown[]; x: readonly unknown[]; substack: readonly unknown[] };

export const writingStats = (sources: SourceCounts) => ({
  shortPosts: sources.telegram.length + sources.x.length,
  essays: sources.substack.length,
});

export const latestWriting = (items: UnifiedWritingItem[]) => ({
  essays: items.filter((item) => item.source === "substack").slice(0, 3),
  posts: items.filter(isMurmurTalk).slice(0, 3),
});
