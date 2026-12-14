import { writing, projects, work } from "#content";
import type { Writing, Project, Work } from "#content";
import substackOriginalsBySlug from "./substack-originals.json";

export type { Writing, Project, Work };

export const allWriting = writing;
export const allProjects = projects;

// Local copies of essays that live on Substack; their old URLs forward to the original
const substackOriginals = new Map<string, string>(Object.entries(substackOriginalsBySlug));

export const published = [...writing]
  .filter((w) => !w.draft && !substackOriginals.has(w.slug))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const bySlug = (slug: string) => published.find((w) => w.slug === slug);

export const movedToSubstack = writing.flatMap((w) => {
  const url = substackOriginals.get(w.slug);
  return url ? [{ slug: w.slug, title: w.title, url }] : [];
});

export const movedBySlug = (slug: string) => movedToSubstack.find((w) => w.slug === slug);

const publishedWork = [...work].filter((w) => !w.draft).sort((a, b) => a.order - b.order);

export const workBySlug = (slug: string) => publishedWork.find((w) => w.slug === slug);

const shiftHeadings = (html: string, by: number) =>
  html.replace(/<(\/?)h([1-6])\b/g, (_, close: string, level: string) => `<${close}h${Math.min(Number(level) + by, 6)}`);

export const aboutCases = publishedWork.map((w) => ({ ...w, content: shiftHeadings(w.content, 2) }));
