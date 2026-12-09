import type { Metadata } from "next";
import { usesSections, usesUpdated } from "@/lib/uses-data";

export const metadata: Metadata = {
  title: "Uses",
  description: "Panda Zeng 實際在用的服務與工具：基礎設施、開發、AI 團隊與日常工具，每一項用來做什麼。",
  alternates: { canonical: "/uses/" },
};

function iconFile(href: string) {
  return `${new URL(href).hostname.replace(/^www\./, "")}.png`;
}

export default function UsesPage() {
  return (
    <div className="uses-page page" lang="zh">
      <header className="max-w-2xl">
        <h1 className="display-tracking font-display text-4xl font-semibold" lang="en">
          Uses
        </h1>
        <p className="mt-4 text-muted">我實際在用的服務與工具，以及各自負責什麼。</p>
        <p className="mt-2 text-sm text-faint tabular-nums">{`更新於 ${usesUpdated}`}</p>
      </header>
      {usesSections.map((section) => (
        <section key={section.id} className="uses-sec" aria-labelledby={`uses-${section.id}`}>
          <h2 id={`uses-${section.id}`} className="text-xl font-semibold">
            {section.title}
          </h2>
          <p className="mt-2 text-muted">{section.intro}</p>
          <ul className="uses-grid">
            {section.items.map((item) => (
              <li key={`${item.name}-${item.alias ?? ""}`} className="uses-tile">
                <h3 className="uses-name">
                  {item.href ? (
                    <a className="uses-link" href={item.href} target="_blank" rel="noopener noreferrer">
                      <img className="uses-icon" src={`/uses-icons/${iconFile(item.href)}`} alt="" width={20} height={20} loading="lazy" />
                      {item.name}
                    </a>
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
