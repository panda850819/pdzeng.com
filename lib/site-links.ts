export const pages = [
  { href: "/writing/", label: "隨口說" },
  { href: "/substack/", label: "文章" },
  { href: "https://news.pdzeng.com/", label: "新聞" },
  { href: "/projects/", label: "專案" },
  { href: "/uses/", label: "工具" },
  { href: "/about/", label: "關於" },
] as const;

// Header nav only; the footer keeps the shorter page list
export const navPages = [...pages, { href: "/cv/", label: "履歷" }] as const;

export const socials = [
  { href: "https://x.com/pdzeng", label: "X" },
  { href: "https://www.linkedin.com/in/pdzeng/", label: "LinkedIn" },
  { href: "https://t.me/pdzeng", label: "Telegram" },
] as const;

export const contactHref = "https://t.me/pdzeng";
export const meetingHref = "https://calendly.com/pdzeng/meetings";
