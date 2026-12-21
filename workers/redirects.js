import essaySlugs from "../lib/essay-slugs.json";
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
const WORK_WITH_ME = `${SITE}/work-with-me/`;
const LEGACY_ARTICLE = /^\/blog\/([^/]+)$/;
const WRITING_ARTICLE = /^\/writing\/([^/]+)$/;
const SUBSTACK_POST = /^https:\/\/pdzeng\.substack\.com\/p\/([^/]+)$/;

const essayPage = (slug) => `${SITE}/writing/${slug}/`;

const essayByLegacySlug = (slug) => (Object.hasOwn(substackOriginals, slug) ? essayPage(slug) : null);

const essayBySubstackSlug = new Map(
  [...Object.entries(substackOriginals), ...Object.entries(essaySlugs)].flatMap(([slug, url]) => {
    const post = SUBSTACK_POST.exec(url);
    return post ? [[post[1], essayPage(slug)]] : [];
  }),
);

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
  const legacy = LEGACY_ARTICLE.exec(path);
  const essay = legacy && essayByLegacySlug(legacy[1]);
  if (essay) return essay;
  if (Object.hasOwn(RETIRED_PAGES, path)) return RETIRED_PAGES[path];
  if (Object.hasOwn(legacyArticles, path)) return legacyArticles[path];
  return null;
}

const inLegacySection = (path) =>
  LEGACY_SECTIONS.some((section) => path === section || path.startsWith(`${section}/`));

export function workTarget(pathname) {
  const path = normalizePath(pathname).toLowerCase();
  return path === WORK_SECTION || path.startsWith(`${WORK_SECTION}/`) ? WORK_WITH_ME : null;
}

export function apexTarget(pathname) {
  const path = normalizePath(pathname);
  return exactTarget(path) ?? (inLegacySection(path) ? ARTICLE_LIST : null);
}

export function unbuiltWritingTarget(pathname) {
  const article = WRITING_ARTICLE.exec(normalizePath(pathname));
  if (!article) return null;
  if (essayBySubstackSlug.has(article[1])) return essayBySubstackSlug.get(article[1]);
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
