"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ContactCta } from "@/components/contact-cta";
import { ExtLink } from "@/components/ext-link";
import { Icon } from "@/components/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { HTML_LANG, localeOf, localize, ui, zhPathOf } from "@/lib/i18n";
import { setScrollLocked } from "@/lib/scroll-lock";
import { navPages, socials, type NavItem } from "@/lib/site-links";
import { LangSwitch } from "@/components/lang-switch";

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);
const isCurrent = (pathname: string, item: NavItem) =>
  !item.external && (item.current ?? []).some((prefix) => withSlash(zhPathOf(pathname)).startsWith(prefix));

function NavLink({ item, pathname, locale }: { item: NavItem; pathname: string; locale: "zh" | "en" }) {
  if (item.external)
    return (
      <ExtLink href={item.href} locale={locale} arrow>
        {item.label}
      </ExtLink>
    );
  return (
    <Link href={item.href} aria-current={isCurrent(pathname, item) ? "page" : undefined}>
      {item.label}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const locale = localeOf(pathname);
  const t = ui[locale];
  const items = navPages(locale);
  const [open, setOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLAnchorElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // The strip stays clear at the top of the page (over the hero on home), then turns solid in the
  // colours of whatever `[data-hdr]` block sits under it; pages without any fall back to t1.
  useEffect(() => {
    const root = document.documentElement;
    const strip = stripRef.current;
    if (!strip) return;
    const paint = () => {
      const h = strip.offsetHeight;
      const mid = h / 2;
      const hero = document.querySelector(".hero");
      root.classList.toggle("scrolled", hero ? hero.getBoundingClientRect().bottom <= h : window.scrollY > 0);
      const under = Array.from(document.querySelectorAll<HTMLElement>("[data-hdr]")).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left <= 20 && r.right > 20 && r.top <= mid && r.bottom > mid;
      });
      const src = under[under.length - 1];
      if (!src) {
        root.style.removeProperty("--hdr-bg");
        root.style.removeProperty("--hdr-fg");
        return;
      }
      // a block whose own background is see-through (the footer) names the child to read instead
      const cs = getComputedStyle((src.dataset.hdr && src.querySelector(src.dataset.hdr)) || src);
      root.style.setProperty("--hdr-bg", cs.backgroundColor);
      root.style.setProperty("--hdr-fg", cs.color);
    };
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    root.classList.add("js-hdr");
    // the theme switch repaints the sections a frame later, so read their colours after it
    const repaint = () => requestAnimationFrame(paint);
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    window.addEventListener("themechange", repaint);
    scheme.addEventListener("change", repaint);
    paint();
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
      window.removeEventListener("themechange", repaint);
      scheme.removeEventListener("change", repaint);
    };
  }, [pathname]);

  useEffect(() => {
    setScrollLocked(open);
    if (open) sheetRef.current?.querySelector<HTMLAnchorElement>(".pages a")?.focus();
    if (!open) return;
    // modal sheet: Esc closes, Tab and Shift+Tab wrap around inside it
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      const sheet = sheetRef.current;
      if (e.key !== "Tab" || !sheet) return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>("a[href], button"));
      const first = items[0];
      const last = items[items.length - 1];
      const inside = sheet.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  const close = () => {
    setOpen(false);
    menuBtnRef.current?.focus();
  };

  return (
    <header className="site-header" lang={HTML_LANG[locale]}>
      <div className="hdr" ref={stripRef} aria-hidden="true" />
      <Link className="lockup" href={localize("/", locale)} aria-label={t.homeLabel}>
        <span className="s">Panda</span>
        <span className="g">ZENG</span>
      </Link>
      <nav className="topnav" aria-label={t.mainNav}>
        {items.map((item) => (
          <NavLink key={item.key} item={item} pathname={pathname} locale={locale} />
        ))}
      </nav>
      <div className="topright">
        <ContactCta locale={locale} />
        <LangSwitch pathname={pathname} />
        <ThemeToggle locale={locale} />
        <a
          ref={menuBtnRef}
          className="menu-btn"
          href="#mnav"
          role="button"
          aria-label={t.openMenu}
          aria-controls="mnav"
          aria-expanded={open}
          onClick={(e) => {
            e.preventDefault();
            setOpen(true);
          }}
          // role="button" promises Space as well as Enter
          onKeyDown={(e) => {
            if (e.key !== " ") return;
            e.preventDefault();
            setOpen(true);
          }}
        >
          <Icon name="menu" />
        </a>
      </div>
      <div
        ref={sheetRef}
        className={`mnav${open ? " open" : ""}`}
        id="mnav"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target === e.currentTarget || target.closest("a")) setOpen(false);
        }}
      >
        <button type="button" className="close" aria-label={t.closeMenu} onClick={close}>
          <span aria-hidden="true">×</span>
        </button>
        <span className="kicker">{t.pages}</span>
        <ul className="pages">
          {items.map((item) => (
            <li key={item.key}>
              <NavLink item={item} pathname={pathname} locale={locale} />
            </li>
          ))}
        </ul>
        <ul className="social">
          <li>
            <span className="kicker">{t.findMe}</span>
          </li>
          {socials.map(({ href, label }) => (
            <li key={href}>
              <ExtLink href={href} locale={locale} me>
                {label}
              </ExtLink>
            </li>
          ))}
        </ul>
        <ContactCta locale={locale} />
      </div>
    </header>
  );
}
