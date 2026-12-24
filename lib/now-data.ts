export const nowUpdated = "2026-12";

import type { Locale } from "@/lib/i18n";

export type NowItem = { title: string; detail: string; link?: { href: string; label: string } };

const now: NowItem[] = [
  { title: "找下一份工作", detail: "全職、兼職、顧問都可以談，歡迎任何合作機會。想找能用營運加上 AI，幫團隊長大的位置。", link: { href: "/about/", label: "關於我" } },
  { title: "減脂", detail: "從 83 kg 開始，目前 80 kg；下一站 75 kg，最後到 70 kg。" },
  { title: "跑步", detail: "一週一次長距離、一次 tempo 或間歇，再加 1–2 天 zone 2。目標是 2027 渣打馬半馬，2:30 內完賽。" },
  { title: "重訓", detail: "一週兩練。" },
  { title: "英文", detail: "跟 AI 家教練英文對話和面試問答：讀一段英文分享，再用自己的話寫三到五句。" },
  { title: "AI 團隊", detail: "用 Grok Bot 組了一支分工的 AI 團隊，處理信件、行程、訓練、理財這些個人事務。", link: { href: "/uses/", label: "看分工" } },
  { title: "投資", detail: "大盤 ETF（S&P 500、0050），定期定額，遇到大跌再加碼。" },
];

const nowEn: NowItem[] = [
  { title: "Looking for my next role", detail: "Full-time, part-time or advisory; I welcome any opportunity to work together. I want a seat where operations plus AI helps a team grow.", link: { href: "/en/about/", label: "About me" } },
  { title: "Cutting fat", detail: "Started at 83 kg, now at 80 kg; next stop 75 kg, then 70 kg." },
  { title: "Running", detail: "One long run and one tempo or interval session a week, plus 1–2 days of zone 2. Goal: the 2027 Standard Chartered half marathon in under 2:30." },
  { title: "Lifting", detail: "Twice a week." },
  { title: "English", detail: "Practicing conversation and interview answers with an AI tutor: read a short English piece, then write three to five sentences in my own words." },
  { title: "AI team", detail: "Built a Grok Bot team with split roles to handle mail, schedule, training and finances.", link: { href: "/en/uses/", label: "See the roles" } },
  { title: "Investing", detail: "Broad-market ETFs (S&P 500, 0050), dollar-cost averaging, adding more on big drops." },
];

export const nowByLocale: Record<Locale, NowItem[]> = { zh: now, en: nowEn };
