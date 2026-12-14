import Link from "next/link";
import { companyUrl, type CompanyName } from "@/lib/companies";
import { cv, type CvLang } from "@/lib/cv-data";

type Role = (typeof cv)[CvLang]["experience"][number];

function groupByCompany(roles: readonly Role[]) {
  const groups: { company: CompanyName; roles: Role[] }[] = [];
  for (const role of roles) {
    const last = groups.at(-1);
    if (last && last.company === role.company) last.roles.push(role);
    else groups.push({ company: role.company, roles: [role] });
  }
  return groups;
}

function spanOf(roles: Role[]) {
  const start = roles.at(-1)!.period.split(" – ")[0];
  const end = roles[0].period.split(" – ")[1];
  return `${start} – ${end}`;
}

function Company({ name }: { name: CompanyName }) {
  const url = companyUrl(name);
  if (!url) return name;
  return (
    <a className="cv-co" href={url} target="_blank" rel="noreferrer">
      {name}
    </a>
  );
}

function Highlights({ items }: { items?: readonly string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted marker:text-faint">
      {items.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </ul>
  );
}

export function CvView({ lang }: { lang: CvLang }) {
  const d = cv[lang];
  const langs = [
    { key: "zh", href: "/cv/", label: "中文", hrefLang: "zh-Hant" },
    { key: "en", href: "/cv/en/", label: "EN", hrefLang: "en" },
  ] as const;

  return (
    <div className="page page-read" lang={d.lang}>
      <header>
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="display-tracking font-display text-4xl font-semibold">{d.name}</h1>
          <nav aria-label={lang === "en" ? "Language" : "語言"} className="flex shrink-0 items-center gap-1 text-sm" data-cv-lang-switch>
            {langs.map((l, i) => (
              <span key={l.key} className="flex items-center gap-1">
                {i > 0 && <span className="text-faint" aria-hidden>/</span>}
                {l.key === lang ? (
                  <span aria-current="page" className="font-medium text-ink">{l.label}</span>
                ) : (
                  <Link href={l.href} hrefLang={l.hrefLang} lang={l.hrefLang} className="text-muted underline-offset-4 hover:underline">
                    {l.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        </div>
        <p className="mt-2 text-bamboo">{d.tagline}</p>
        <p className="mt-5 max-w-2xl text-muted">{d.summary}</p>
      </header>

      <section className="mt-14" aria-labelledby="cv-experience">
        <h2 id="cv-experience" className="display-tracking mb-6 font-display text-2xl font-semibold">
          {d.labels.experience}
        </h2>
        <ol className="space-y-8">
          {groupByCompany(d.experience).map((g) =>
            g.roles.length === 1 ? (
              <li key={g.company} className="border-b border-line pb-8 last:border-b-0">
                <div data-role className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="font-display text-lg font-medium">
                    {g.roles[0].role} <span className="text-muted">· <Company name={g.company} /></span>
                  </h3>
                  <p className="shrink-0 text-sm text-faint tabular-nums">{g.roles[0].period}</p>
                </div>
                {g.roles[0].location && <p className="mt-1 text-xs text-faint">{g.roles[0].location}</p>}
                <Highlights items={g.roles[0].highlights} />
              </li>
            ) : (
              <li key={g.company} className="border-b border-line pb-8 last:border-b-0">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="font-display text-lg font-medium"><Company name={g.company} /></h3>
                  <p className="shrink-0 text-sm text-faint tabular-nums">{spanOf(g.roles)}</p>
                </div>
                <ol className="mt-4 space-y-6 border-l border-line pl-5">
                  {g.roles.map((r) => (
                    <li key={r.role}>
                      <div data-role className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <h4 className="font-medium text-ink">{r.role}</h4>
                        <p className="shrink-0 text-sm text-faint tabular-nums">{r.period}</p>
                      </div>
                      {r.location && <p className="mt-1 text-xs text-faint">{r.location}</p>}
                      <Highlights items={r.highlights} />
                    </li>
                  ))}
                </ol>
              </li>
            ),
          )}
        </ol>
      </section>

      <section className="mt-14" aria-labelledby="cv-achievements">
        <h2 id="cv-achievements" className="display-tracking mb-6 font-display text-2xl font-semibold">
          {d.labels.achievements}
        </h2>
        <ul className="space-y-3">
          {d.achievements.map((a) => (
            <li key={a.title} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-sm text-ink">{a.title}</span>
              <span className="shrink-0 text-sm text-faint tabular-nums">{a.year}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="cv-education">
        <h2 id="cv-education" className="display-tracking mb-6 font-display text-2xl font-semibold">
          {d.labels.education}
        </h2>
        <ul className="space-y-4">
          {d.education.map((e) => (
            <li key={e.degree} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="text-sm text-ink">{e.school}</p>
                <p className="text-sm text-muted">{e.degree}</p>
              </div>
              <span className="shrink-0 text-sm text-faint tabular-nums">{e.period}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="cv-skills">
        <h2 id="cv-skills" className="display-tracking mb-6 font-display text-2xl font-semibold">
          {d.labels.skills}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {d.skills.map((s) => (
            <div key={s.group}>
              <h3 className="text-sm font-medium text-ink">{s.group}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {s.items.map((item) => (
                  <span key={item} className="surface-2 hairline rounded-full px-3 py-1 text-xs text-muted">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
