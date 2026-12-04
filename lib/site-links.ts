export const pages = [
  { href: "/work/", label: "工作" },
  { href: "/writing/", label: "隨口說" },
  { href: "/substack/", label: "文章" },
  { href: "/about/", label: "關於" },
] as const;

export const footerOnlyPages = [{ href: "/uses/", label: "工具" }] as const;

// Header nav only; the footer keeps the shorter page list
export const navPages = [...pages, { href: "/cv/", label: "履歷" }] as const;

export const socials = [
  { href: "https://x.com/pandazeng1", label: "X" },
  { href: "https://www.linkedin.com/in/pdzeng/", label: "LinkedIn" },
  { href: "https://t.me/pdzeng", label: "Telegram" },
] as const;

export const contactHref = "https://t.me/pdzeng";
export const meetingHref = "https://calendly.com/pdzeng/meetings";
