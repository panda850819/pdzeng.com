import type { Metadata } from "next";
import { FEED_ALTERNATES, OG_ALT_EN, OG_SIZE } from "@/lib/site-meta";

export type Locale = "zh" | "en";

export const HTML_LANG = { zh: "zh-Hant", en: "en" } as const;

export const localeOf = (pathname: string): Locale => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "zh");

export const zhPathOf = (pathname: string) => (localeOf(pathname) === "en" ? pathname.slice(3) || "/" : pathname);

export const localize = (path: string, locale: Locale) => {
  if (!path.startsWith("/") || locale === "zh") return path;
  return path === "/" ? "/en/" : `/en${path}`;
};

export const counterpartOf = (pathname: string) => {
  const zh = zhPathOf(pathname);
  return localeOf(pathname) === "en" ? zh : localize(zh, "en");
};

export const pageMeta = (zhPath: string, locale: Locale): Pick<Metadata, "alternates" | "openGraph"> => ({
  alternates: {
    canonical: localize(zhPath, locale),
    languages: { "zh-Hant": zhPath, en: localize(zhPath, "en"), "x-default": zhPath },
    types: FEED_ALTERNATES,
  },
  ...(locale === "en" && {
    openGraph: {
      url: localize(zhPath, locale),
      siteName: "Panda Zeng",
      locale: "en_US",
      type: "website",
      images: [{ url: "/en/opengraph-image", type: "image/png", ...OG_SIZE, alt: OG_ALT_EN }],
    },
  }),
});

export const ui = {
  zh: {
    mainNav: "主選單",
    homeLabel: "Panda Zeng 首頁",
    openMenu: "開啟選單",
    closeMenu: "關閉選單",
    menu: "選單",
    pages: "頁面",
    findMe: "找我",
    theme: "亮暗",
    themeLabel: "切換亮暗主題",
    contact: "預約聊聊",
    newTab: "（開新分頁）",
    langSwitchShort: "EN",
    langSwitchLabel: "（切換到英文版）",
    writingTabs: "寫作分頁",
    essays: "文章",
    posts: "隨口說",
    feed: { view: "檢視方式", list: "列表檢視", grid: "格狀檢視", empty: "還沒有短貼。", more: "載入更早的短貼", openPost: "在 Telegram 看原貼文" },
  },
  en: {
    mainNav: "Main",
    homeLabel: "Panda Zeng home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    pages: "Pages",
    findMe: "Find me",
    theme: "Theme",
    themeLabel: "Toggle dark theme",
    contact: "Book a call",
    newTab: " (opens in new tab)",
    langSwitchShort: "中",
    langSwitchLabel: " (switch to Chinese)",
    writingTabs: "Writing sections",
    essays: "Essays",
    posts: "Notes",
    feed: { view: "View", list: "List view", grid: "Grid view", empty: "No posts yet.", more: "Load older posts", openPost: "Open the original Telegram post" },
  },
} as const;

export const copy = {
  zh: {
    home: {
      cases: "案例",
      casesAside: " 個成果",
      work: "工作",
      workAside: " 段經歷",
      off: "工作之外",
      offAside: " 件事",
      writing: "寫作",
      latest: "最新",
      all: "全部 →",
      cv: "看完整經歷 →",
      shortPosts: " 則短貼",
      essaysCount: " 篇長文",
      web3: ["Web3 ", " 至今"],
    },
    about: {
      title: "關於 Panda",
      cv: "看履歷 →",
      cvNote: "完整經歷、獲獎與技能",
      career: "經歷",
      careerMore: "完整經歷在履歷 →",
      cases: "案例",
      facts: "關鍵數據",
      contact: "聯絡",
      contactNote: "想找我聊聊，可以在這些地方找到我。",
    },
    projects: { title: "Side Projects", tagline: "做過的東西，狀態照實寫。", featured: "精選", more: "開源與更多" },
    substack: { sub: "寫在 Substack 的長文，關於工作、管理與 AI。", count: " 篇", latest: "最新 ", subscribe: "到 Substack 訂閱 →" },
    writing: { lede: ["Telegram ", " 上隨手寫下的短貼，每則連回原文。X 上是 ", "。"], count: " 則" },
    uses: { intro: "我實際在用的服務與工具，以及各自負責什麼。", updated: "更新於 " },
    now: { title: "現在", tagline: "我最近在做的事", updated: "更新於 " },
  },
  en: {
    home: {
      cases: "Case studies",
      casesAside: " results",
      work: "Work",
      workAside: " roles",
      off: "Outside work",
      offAside: " things",
      writing: "Writing",
      latest: "Latest",
      all: "All →",
      cv: "Full CV →",
      shortPosts: " short posts",
      essaysCount: " essays",
      web3: ["In Web3 since ", ""],
    },
    about: {
      title: "About Panda",
      cv: "Read my CV →",
      cvNote: "Full experience, awards and skills",
      career: "Experience",
      careerMore: "Full history in the CV →",
      cases: "Case studies",
      facts: "Key numbers",
      contact: "Contact",
      contactNote: "If you'd like to talk, you can find me here.",
    },
    projects: { title: "Side projects", tagline: "Things I've built, with their real status.", featured: "Featured", more: "Open source and more" },
    substack: { sub: "Long-form writing on Substack about work, management and AI, in Traditional Chinese.", count: " essays", latest: "Latest ", subscribe: "Subscribe on Substack →" },
    writing: { lede: ["Short posts from Telegram ", ", each linking back to the original. Posts are in Traditional Chinese. On X I'm ", "."], count: " posts" },
    uses: { intro: "The services and tools I actually use, and what each one is for.", updated: "Updated " },
    now: { title: "Now", tagline: "What I'm doing lately", updated: "Updated " },
  },
} as const;
