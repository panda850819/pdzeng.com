import { localize, type Locale } from "@/lib/i18n";

export type NavItem = { key: string; href: string; label: string; external?: boolean; current?: readonly string[] };

const LABELS = {
  zh: { home: "首頁", writing: "寫作", projects: "專案", about: "關於", news: "新聞", hire: "合作方式", uses: "工具", cv: "履歷" },
  en: { home: "Home", writing: "Writing", projects: "Projects", about: "About", news: "News", hire: "How I work", uses: "Uses", cv: "CV" },
} as const;

const NEWS = "https://news.pdzeng.com/";

export const navPages = (locale: Locale): NavItem[] => {
  const l = LABELS[locale];
  return [
    { key: "writing", href: localize("/substack/", locale), label: l.writing, current: ["/substack/", "/writing/"] },
    { key: "projects", href: localize("/projects/", locale), label: l.projects, current: ["/projects/"] },
    { key: "about", href: localize("/about/", locale), label: l.about, current: ["/about/", "/cv/"] },
    { key: "hire", href: localize("/work-with-me/", locale), label: l.hire, current: ["/work-with-me/"] },
    { key: "news", href: NEWS, label: l.news, external: true },
  ];
};

export const footerPages = (locale: Locale): NavItem[] => {
  const l = LABELS[locale];
  return [
    { key: "home", href: localize("/", locale), label: l.home },
    ...navPages(locale),
    { key: "uses", href: localize("/uses/", locale), label: l.uses },
    { key: "cv", href: localize("/cv/", locale), label: l.cv },
  ];
};

export const socials = [
  { href: "https://x.com/pdzeng", label: "X" },
  { href: "https://www.linkedin.com/in/pdzeng/", label: "LinkedIn" },
  { href: "https://t.me/pdzeng", label: "Telegram" },
] as const;

export const meetingHref = "https://calendly.com/pdzeng/meetings";
