import type { Metadata } from "next";
import { allProjects } from "@/lib/content";
import { openSourceRepos } from "@/lib/github";

export const metadata: Metadata = {
  title: "專案",
  description: "Panda Zeng 做過的專案，以及 GitHub 上的開源動態。",
};

export default function ProjectsPage() {
  const projects = [...allProjects].sort((a, b) => Number(b.featured) - Number(a.featured));
  const repos = openSourceRepos(projects.map((p) => p.url));

  return (
    <div className="page" lang="zh-Hant">
      <h1 className="page-title font-display text-4xl font-semibold">
        專案
        <span className="page-tagline">做過的東西，狀態照實寫。</span>
      </h1>

      <ul className="proj-list">
        {projects.map((project) => (
          <li key={project.title}>
            <h2 className="proj-name">
              <a href={project.url} target="_blank" rel="noreferrer">
                {project.title}
              </a>
            </h2>
            <p className="proj-desc">{project.description}</p>
            {project.techs.length > 0 && <p className="proj-meta">{project.techs.join(" · ")}</p>}
          </li>
        ))}
      </ul>

      {repos.length > 0 && (
        <section className="proj-oss" aria-labelledby="oss-activity">
          <h2 id="oss-activity" className="proj-h2">
            開源動態
          </h2>
          <p className="proj-note">每天從 GitHub 同步，依最近更新排序。</p>
          <ul className="proj-repos">
            {repos.map((repo) => (
              <li key={repo.url}>
                <a className="proj-name" href={repo.url} target="_blank" rel="noreferrer">
                  {repo.name}
                </a>
                {repo.description && (
                  <p className="proj-desc" lang="en">
                    {repo.description}
                  </p>
                )}
                <p className="proj-meta tabular-nums">
                  {[repo.language, repo.stars > 0 ? `★ ${repo.stars}` : null, repo.pushedAt].filter(Boolean).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
