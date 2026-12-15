import Link from "next/link";
import { counterpartOf, HTML_LANG, localeOf, localize, ui, zhPathOf } from "@/lib/i18n";

export const TRANSLATED = ["/", "/about/", "/projects/", "/substack/", "/writing/", "/uses/", "/now/", "/cv/", "/work-with-me/"] as const;

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);

const switchTarget = (pathname: string) => {
  const path = withSlash(pathname);
  const other = localeOf(path) === "en" ? "zh" : "en";
  return (TRANSLATED as readonly string[]).includes(zhPathOf(path)) ? counterpartOf(path) : localize("/", other);
};

export function LangSwitch({ pathname }: { pathname: string }) {
  const locale = localeOf(withSlash(pathname));
  const other = locale === "en" ? "zh" : "en";
  const t = ui[locale];
  return (
    <Link className="lang-btn" href={switchTarget(pathname)} hrefLang={HTML_LANG[other]}>
      <span lang={HTML_LANG[other]}>{t.langSwitchShort}</span>
      <span className="sr-only">{t.langSwitchLabel}</span>
    </Link>
  );
}
