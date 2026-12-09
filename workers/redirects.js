import substackOriginals from "../lib/substack-originals.json";
import legacyArticles from "../docs/redirect-map.json";

export const SITE = "https://pdzeng.com";
export const HOME = `${SITE}/`;
export const ARTICLE_LIST = `${SITE}/substack/`;

const RETIRED_PAGES = {
  "/experience": `${SITE}/cv/`,
  "/bookmarks": HOME,
};

const BLOG_HOST_FILES = {
  "/rss.xml": `${SITE}/rss.xml`,
  "/llms.txt": `${SITE}/llms.txt`,
  "/projects": `${SITE}/projects/`,
};

const LEGACY_SECTIONS = ["/blog", "/notes"];

const PAUSED_SECTIONS = { "/work": `${SITE}/about/` };
const MOVED_ARTICLE = /^\/(?:blog|writing)\/([^/]+)$/;

export function normalizePath(pathname) {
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

export function apexTarget(pathname) {
  const path = normalizePath(pathname);
  return exactTarget(path) ?? (inLegacySection(path) ? ARTICLE_LIST : null);
}

export function pausedTarget(pathname) {
  const path = normalizePath(pathname);
  for (const [section, target] of Object.entries(PAUSED_SECTIONS)) {
    if (path === section || path.startsWith(`${section}/`)) return target;
  }
  return null;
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
