import substackOriginals from "../lib/substack-originals.json";
import legacyArticles from "../docs/redirect-map.json";

const SITE = "https://pdzeng.com";
const HOME = `${SITE}/`;
export const ARTICLE_LIST = `${SITE}/substack/`;

const RETIRED_PAGES = {
  "/experience": `${SITE}/cv/`,
  "/bookmarks": HOME,
  "/cv/en": `${SITE}/en/cv/`,
};

const BLOG_HOST_FILES = {
  "/rss.xml": `${SITE}/rss.xml`,
  "/llms.txt": `${SITE}/llms.txt`,
  "/projects": `${SITE}/projects/`,
};

const LEGACY_SECTIONS = ["/blog", "/notes"];

const WORK_SECTION = "/work";
const ABOUT_CASES = `${SITE}/about/#cases`;
export const WORK_CASE_SLUGS = ["tonx-ops-from-zero", "yei-ops-with-ai"];
const MOVED_ARTICLE = /^\/(?:blog|writing)\/([^/]+)$/;
const WRITING_ARTICLE = /^\/writing\/([^/]+)$/;

function normalizePath(pathname) {
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  path = path.replace(/\/{2,}/g, "/");
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

function exactTarget(path) {
  const moved = MOVED_ARTICLE.exec(path);
  if (moved && Object.hasOwn(substackOriginals, moved[1])) return substackOriginals[moved[1]];
  if (Object.hasOwn(RETIRED_PAGES, path)) return RETIRED_PAGES[path];
  if (Object.hasOwn(legacyArticles, path)) return legacyArticles[path];
  return null;
}

const inLegacySection = (path) =>
  LEGACY_SECTIONS.some((section) => path === section || path.startsWith(`${section}/`));

export function workCaseTarget(pathname) {
  const path = normalizePath(pathname);
  if (path === WORK_SECTION) return ABOUT_CASES;
  if (!path.startsWith(`${WORK_SECTION}/`)) return null;
  const slug = path.slice(WORK_SECTION.length + 1);
  return WORK_CASE_SLUGS.includes(slug) ? `${SITE}/about/#${slug}` : ABOUT_CASES;
}

export function apexTarget(pathname) {
  const path = normalizePath(pathname);
  return exactTarget(path) ?? (inLegacySection(path) ? ARTICLE_LIST : null);
}

export function unbuiltWritingTarget(pathname) {
  const article = WRITING_ARTICLE.exec(normalizePath(pathname));
  if (!article) return null;
  for (const section of LEGACY_SECTIONS) {
    const key = `${section}/${article[1]}`;
    if (Object.hasOwn(legacyArticles, key)) return legacyArticles[key];
  }
  return ARTICLE_LIST;
}

export function blogHostTarget(pathname) {
  const path = normalizePath(pathname);
  if (path === "/") return HOME;
  if (Object.hasOwn(BLOG_HOST_FILES, path)) return BLOG_HOST_FILES[path];
  for (const candidate of [path, `/blog${path}`, `/notes${path}`]) {
    const target = exactTarget(candidate);
    if (target) return target;
  }
  return ARTICLE_LIST;
}
