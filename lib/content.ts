import { writing, projects, work } from "#content";
import substackOriginalsBySlug from "./substack-originals.json";

export const allProjects = projects;

// Local copies of essays that live on Substack; their old URLs forward to the original
const substackOriginals = new Map<string, string>(Object.entries(substackOriginalsBySlug));

export const published = [...writing]
  .filter((w) => !w.draft && !substackOriginals.has(w.slug))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

const publishedWork = (locale: "zh-TW" | "en") =>
  [...work].filter((w) => !w.draft && w.locale === locale).sort((a, b) => a.order - b.order);

export const workBySlug = (slug: string) => publishedWork("zh-TW").find((w) => w.slug === slug);

const shiftHeadings = (html: string, by: number) =>
  html.replace(/<(\/?)h([1-6])\b/g, (_, close: string, level: string) => `<${close}h${Math.min(Number(level) + by, 6)}`);

const casesOf = (locale: "zh-TW" | "en") => publishedWork(locale).map((w) => ({ ...w, content: shiftHeadings(w.content, 2) }));

export const aboutCases = casesOf("zh-TW");
export const aboutCasesEn = casesOf("en");
