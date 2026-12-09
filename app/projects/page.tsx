import type { Metadata } from "next";
import { allProjects } from "@/lib/content";
import { githubRepos, openSourceRepos } from "@/lib/github";

export const metadata: Metadata = {
  title: "專案",
  description: "Panda Zeng 做過的專案，以及 GitHub 上的開源動態。",
};

type Row = { name: string; url: string; description: string; kind: string; stars: number; lang?: "en" };

const pad = (n: number) => String(n).padStart(2, "0");

export default function ProjectsPage() {
  const projects = [...allProjects].sort((a, b) => a.order - b.order);
  const starsOf = (url: string) => githubRepos.find((r) => r.url.toLowerCase() === url.replace(/\/$/, "").toLowerCase())?.stars ?? 0;
  const featured = projects.filter((p) => p.featured);
  const rows: Row[] = [
    ...projects
      .filter((p) => !p.featured)
      .map((p) => ({ name: p.title, url: p.url, description: p.description, kind: p.techs[0] ?? "", stars: starsOf(p.url) })),
    ...openSourceRepos(projects.map((p) => p.url)).map((r) => ({
      name: r.name,
      url: r.url,
      description: r.description ?? "",
      kind: r.language ?? "",
      stars: r.stars,
      lang: "en" as const,
    })),
  ];

  return (
    <div className="page" lang="zh-Hant">
      <h1 className="page-title font-display text-4xl font-semibold">
        專案
        <span className="page-tagline">做過的東西，狀態照實寫。</span>
      </h1>

      <section className="proj-sec" aria-labelledby="proj-featured">
        <header className="proj-sec-head">
          <span className="proj-num">01</span>
          <h2 id="proj-featured">精選</h2>
          <span className="proj-count tabular-nums">{pad(featured.length)}</span>
        </header>
        <ul className="proj-tiles">
          {featured.map((p) => {
            const stars = starsOf(p.url);
            return (
              <li key={p.title}>
                <a href={p.url} target="_blank" rel="noreferrer" className="proj-tile">
                  {p.cover ? (
                    <img className="cover" src={p.cover} alt="" width={1200} height={750} loading="lazy" />
                  ) : (
                    <div className="cover cover-plain" aria-hidden="true">
                      <p className="cover-word">{p.title}</p>
                    </div>
                  )}
                  <div className="proj-tile-head">
                    <span className="proj-mark" aria-hidden="true">
                      {p.title[0]}
                    </span>
                    <span className="proj-name">{p.title}</span>
                    {stars > 0 && <span className="proj-stars tabular-nums">★ {stars}</span>}
                  </div>
                  <p className="proj-desc">{p.description}</p>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {rows.length > 0 && (
        <section className="proj-sec" aria-labelledby="proj-more">
          <header className="proj-sec-head">
            <span className="proj-num">02</span>
            <h2 id="proj-more">開源與更多</h2>
            <span className="proj-count tabular-nums">{pad(rows.length)}</span>
          </header>
          <ol className="proj-rows">
            {rows.map((r, i) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer" className="proj-row">
                  <span className="proj-num tabular-nums">{pad(i + 1)}</span>
                  <span className="proj-name">{r.name}</span>
                  <span className="proj-desc" lang={r.lang}>
                    {r.description}
                  </span>
                  <span className="proj-kind">{r.kind}</span>
                  <span className="proj-stars tabular-nums">{r.stars > 0 ? `★ ${r.stars}` : ""}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
