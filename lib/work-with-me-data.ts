import type { Locale } from "@/lib/i18n";

export type Faq = { q: string; a: string[] };

export const workWithMeUpdated = "2026-12-24";

export const workWithMeByLocale: Record<Locale, { title: string; tagline: string; faqs: Faq[]; cta: string; ctaLead: string; updated: string }> = {
  zh: {
    title: "合作方式",
    tagline: "第一通電話會問的，先寫在這裡。",
    faqs: [
      {
        q: "可以怎麼合作？",
        a: ["全職、兼職、顧問都可以談：加入團隊做營運，或協助一段時間的營運與 AI 導入。歡迎任何合作機會。", "不確定哪種適合，先約一通 30 分鐘的電話聊。"],
      },
      {
        q: "合作怎麼開始？",
        a: ["先一通電話聊公司現在卡在哪裡、團隊多大、希望半年後變成什麼樣子。", "接著我會花兩週跟相關的人 1 on 1，把工作內容和顧慮摸清楚，再提出第一份優先順序。"],
      },
      {
        q: "第一個月會看到什麼？",
        a: ["一份盤點：流程、權限、工具和誰在做什麼，以及一份先做哪三件事的清單。", "還有第一個跑起來的流程，通常是月結、招募或報銷其中之一。"],
      },
      {
        q: "AI 導入是怎麼做的？",
        a: ["先自己把流程想清楚，再交給 AI。", "在 Yei Finance，兩位從零開始的成員三個月內能獨立完成月結與招募，月結從預計約 2 週縮短到 3–5 天。"],
      },
      {
        q: "適合什麼樣的團隊？",
        a: ["10 到 50 人、還沒有專職營運、或營運散在創辦人身上的新創，特別是 Web3 與 AI 相關。", "在 TONX，我和創辦人一起把團隊從 10 人建到 50 人，由我主導招募。"],
      },
      {
        q: "費用怎麼算？",
        a: ["全職依職級談。", "顧問以月計，範圍、期間和費用開始前先談定。"],
      },
    ],
    ctaLead: "還有別的問題，直接約。",
    cta: "預約聊聊",
    updated: "更新於 ",
  },
  en: {
    title: "Work with me",
    tagline: "What you'd ask on a first call, answered here.",
    faqs: [
      {
        q: "How can we work together?",
        a: ["Full-time, part-time or advisory: I can join your team to run operations, or help with operations and AI adoption for a set period. I welcome any opportunity to work together.", "If you're not sure which fits, book a 30-minute call."],
      },
      {
        q: "How does it start?",
        a: ["With a call about where the company is stuck, how big the team is, and where you want it in six months.", "Then I spend two weeks in one-on-ones with the people involved before proposing a first set of priorities."],
      },
      {
        q: "What will I see in the first month?",
        a: ["An inventory of processes, access, tools and who does what, plus a short list of the first three things to fix.", "And the first process running, usually month-end close, hiring or expenses."],
      },
      {
        q: "How do you bring in AI?",
        a: ["Get the process clear first, then hand it to AI.", "At Yei Finance, two people starting from zero ran month-end close and hiring on their own within three months, and close went from a planned two weeks or so to 3–5 days."],
      },
      {
        q: "Which teams is this for?",
        a: ["Startups of 10 to 50 people with no dedicated operations yet, or with operations still sitting on the founders, especially in Web3 and AI.", "At TONX the founders and I built the team from 10 to 50 people, and I led recruiting."],
      },
      {
        q: "What does it cost?",
        a: ["Full-time depends on the level.", "Advisory is monthly, with scope, length and fee agreed before we start."],
      },
    ],
    ctaLead: "Anything else, just book a call.",
    cta: "Book a call",
    updated: "Updated ",
  },
};
