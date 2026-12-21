"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { TocItem } from "@/lib/essay-toc";

type TocBranch = TocItem & { children: TocItem[] };

const ACTIVE_LINE_SLACK_PX = 8;

const outline = (items: TocItem[]) =>
  items.reduce<TocBranch[]>((tree, item) => {
    const parent = tree.at(-1);
    if (item.level === 3 && parent) parent.children.push(item);
    else tree.push({ ...item, children: [] });
    return tree;
  }, []);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const jumpTo = (id: string) => {
  const heading = document.getElementById(id);
  if (!heading) return;
  window.history.replaceState(window.history.state, "", `#${id}`);
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(window.scrollY, { immediate: true });
    lenis.scrollTo(heading);
  } else heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
};

function useHeadingInView(ids: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  const key = ids.join("\n");
  useEffect(() => {
    const headings = key
      .split("\n")
      .map((id) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => heading !== null);
    if (headings.length === 0) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = Number.parseFloat(getComputedStyle(headings[0]).scrollMarginTop || "0") + ACTIVE_LINE_SLACK_PX;
      let passed: string | null = null;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > line) break;
        passed = heading.id;
      }
      setCurrent(passed);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);
  return current;
}

function TocList({ tree, current, onPick }: { tree: TocBranch[]; current: string | null; onPick: (event: MouseEvent<HTMLAnchorElement>, id: string) => void }) {
  const link = (item: TocItem) => (
    <a href={`#${item.id}`} aria-current={item.id === current ? "location" : undefined} onClick={(event) => onPick(event, item.id)}>
      {item.text}
    </a>
  );
  return (
    <ul className="essay-toc-list">
      {tree.map((branch) => (
        <li key={branch.id}>
          {link(branch)}
          {branch.children.length > 0 && (
            <ul>
              {branch.children.map((child) => (
                <li key={child.id}>{link(child)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export function EssayToc({ items }: { items: TocItem[] }) {
  const current = useHeadingInView(items.map((item) => item.id));
  const foldRef = useRef<HTMLDetailsElement>(null);
  const railRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const active = rail?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!rail || !active || rail.scrollHeight <= rail.clientHeight) return;
    const top = active.offsetTop;
    const bottom = top + active.offsetHeight;
    if (top < rail.scrollTop) rail.scrollTop = top - rail.clientHeight / 3;
    else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - (rail.clientHeight * 2) / 3;
  }, [current]);

  if (items.length === 0) return null;
  const tree = outline(items);
  const pick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (foldRef.current) foldRef.current.open = false;
    jumpTo(id);
  };

  return (
    <>
      <details ref={foldRef} className="essay-toc-fold">
        <summary>目錄</summary>
        <nav aria-label="目錄">
          <TocList tree={tree} current={current} onPick={pick} />
        </nav>
      </details>
      <nav ref={railRef} className="essay-toc-rail" aria-label="目錄" data-lenis-prevent>
        <p className="essay-toc-title" aria-hidden="true">
          目錄
        </p>
        <TocList tree={tree} current={current} onPick={pick} />
      </nav>
    </>
  );
}
