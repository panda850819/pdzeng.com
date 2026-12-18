"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ContactCta } from "@/components/contact-cta";
import { ExtLink } from "@/components/ext-link";
import type { ReactNode } from "react";
import { HTML_LANG, localeOf, ui } from "@/lib/i18n";
import { footerPages, socials } from "@/lib/site-links";

const feeds = [
  { href: "/rss.xml", label: "RSS" },
  { href: "https://pdzeng.substack.com/subscribe", label: "Newsletter" },
];

export function Footer({ route, signature }: { route: ReactNode; signature: ReactNode }) {
  const locale = localeOf(usePathname() ?? "/");
  const t = ui[locale];
  return (
    <footer className="foot" lang={HTML_LANG[locale]} data-hdr=".fcard">
      <div className="fcard">
        <div className="ftab" aria-hidden="true" />
        {route}
        <div className="fsig">{signature}</div>
        <section className="fcta" aria-label={t.contact}>
          <ContactCta locale={locale} />
        </section>
        <div className="fcols">
          <ul>
            <li>
              <span className="kicker">{t.pages}</span>
            </li>
            {footerPages(locale).map((item) => (
              <li key={item.key}>
                {item.external ? (
                  <ExtLink className={locale === "zh" ? "cjk" : undefined} href={item.href} locale={locale} arrow>
                    {item.label}
                  </ExtLink>
                ) : (
                  <Link className={locale === "zh" ? "cjk" : undefined} href={item.href}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <ul>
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
        </div>
      </div>
      <div className="legal">
        <span>© {new Date().getFullYear()} Panda Zeng</span>
        <span className="feeds">
          {feeds.map(({ href, label }) =>
            href.startsWith("http") ? (
              <ExtLink key={href} href={href} locale={locale}>
                {label}
              </ExtLink>
            ) : (
              <a key={href} href={href}>
                {label}
              </a>
            ),
          )}
          <span>pdzeng.com</span>
        </span>
      </div>
    </footer>
  );
}
