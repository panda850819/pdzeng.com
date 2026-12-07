"use client";

import { useState, type KeyboardEvent } from "react";
import type { UsesSection } from "@/lib/uses-data";

const drawerId = (sectionId: string, index: number) => `uses-${sectionId}-${index + 1}`;

const NAV_KEYS: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
};

function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  const step = NAV_KEYS[e.key];
  const cabinet = e.currentTarget.closest(".cabinet");
  if (!step || !cabinet) return;
  const fronts = Array.from(cabinet.querySelectorAll<HTMLButtonElement>(".drawer-front"));
  const next = fronts[step(fronts.indexOf(e.currentTarget), fronts.length)];
  e.preventDefault();
  next?.focus();
}

export function UsesCabinet({ sections }: { sections: UsesSection[] }) {
  const allIds = sections.flatMap((s) => s.items.map((_, i) => drawerId(s.id, i)));
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const allOpen = open.size === allIds.length;

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <noscript>
        <style>{`.drawer-panel{grid-template-rows:1fr!important;visibility:visible!important}.drawer-pull,.uses-toggle-all{display:none!important}`}</style>
      </noscript>
      <div className="uses-toolbar">
        <p className="text-sm text-faint">{`${sections.length} 區 · ${allIds.length} 格抽屜`}</p>
        <button
          type="button"
          className="uses-toggle-all"
          aria-pressed={allOpen}
          onClick={() => setOpen(allOpen ? new Set() : new Set(allIds))}
        >
          {allOpen ? "全部收回" : "全部拉開"}
        </button>
      </div>
      {sections.map((section, s) => {
        const headingId = `uses-${section.id}`;
        return (
          <section key={section.id} className="uses-sec" aria-labelledby={headingId}>
            <div className="uses-sec-head">
              <p className="uses-sec-no tabular-nums" aria-hidden="true">
                {String(s + 1).padStart(2, "0")}
              </p>
              <h2 id={headingId} className="display-tracking font-display text-2xl font-semibold" lang="en">
                {section.title}
              </h2>
              <p className="mt-1 text-sm text-faint">{section.label}</p>
              <p className="mt-3 text-muted">{section.intro}</p>
            </div>
            <ul className="cabinet">
              {section.items.map((item, i) => {
                const id = drawerId(section.id, i);
                const isOpen = open.has(id);
                return (
                  <li key={id} className="drawer" data-open={isOpen || undefined}>
                    <h3 className="drawer-title">
                      <button
                        type="button"
                        className="drawer-front"
                        id={`${id}-front`}
                        aria-expanded={isOpen}
                        aria-controls={id}
                        onClick={() => toggle(id)}
                        onKeyDown={moveFocus}
                      >
                        <span className="drawer-no tabular-nums" aria-hidden="true">
                          {`${section.title[0]}${i + 1}`}
                        </span>
                        <span className="drawer-label">
                          <span className="drawer-name">{item.name}</span>
                          {item.alias && <span className="drawer-alias">{item.alias}</span>}
                        </span>
                        <span className="drawer-pull" aria-hidden="true" />
                      </button>
                    </h3>
                    <div className="drawer-panel" id={id}>
                      <div>
                        <p>{item.use}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
