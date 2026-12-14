import { ExtLink } from "@/components/ext-link";
import { HTML_LANG, copy, type Locale } from "@/lib/i18n";
import { usesSections, usesSectionsEn, usesUpdated } from "@/lib/uses-data";

function iconFile(href: string) {
  return `${new URL(href).hostname.replace(/^www\./, "")}.png`;
}

export function UsesPage({ locale }: { locale: Locale }) {
  const sections = locale === "en" ? usesSectionsEn : usesSections;
  return (
    <div className="uses-page page" lang={HTML_LANG[locale]}>
      <header className="max-w-2xl">
        <h1 className="display-tracking font-display text-2xl font-bold" lang="en">
          Uses
        </h1>
        <p className="mt-4 text-muted">
          {copy[locale].uses.intro}
        </p>
        <p className="mt-2 text-sm text-faint tabular-nums">{`${copy[locale].uses.updated}${usesUpdated}`}</p>
      </header>
      {sections.map((section) => (
        <section key={section.id} className="uses-sec" aria-labelledby={`uses-${section.id}`}>
          <h2 id={`uses-${section.id}`} className="text-lg font-bold">
            {section.title}
          </h2>
          <p className="mt-2 text-muted">{section.intro}</p>
          <ul className="uses-grid">
            {section.items.map((item) => (
              <li key={`${item.name}-${item.alias ?? ""}`} className="uses-tile">
                <h3 className="uses-name">
                  {item.href ? (
                    <ExtLink className="uses-link" href={item.href} locale={locale}>
                      <img className="uses-icon" src={`/uses-icons/${iconFile(item.href)}`} alt="" width={20} height={20} loading="lazy" />
                      {item.name}
                    </ExtLink>
                  ) : (
                    item.name
                  )}
                  {item.alias && <span className="uses-alias">{item.alias}</span>}
                </h3>
                <p className="uses-use">{item.use}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
