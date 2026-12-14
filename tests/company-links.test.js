import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { companies, companyUrl } from "../lib/companies.ts";
import { cv } from "../lib/cv-data.ts";
import { jobs } from "../lib/home-data.ts";

const ROOT = join(import.meta.dir, "..");

const mainOf = (rel) => {
  const file = join(ROOT, "out", rel);
  if (!existsSync(file)) throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  const html = readFileSync(file, "utf8");
  return html.slice(html.indexOf('<main id="main-content"'), html.indexOf("</main>"));
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const encode = (s) => s.replaceAll("&", "&amp;");
const anchorsAround = (html, name) => [...html.matchAll(new RegExp(`<a ([^>]*)>${escape(encode(name))}(?=<)`, "g"))].map((m) => m[1]);

const pages = [
  { page: "cv/index.html", names: cv.zh.experience.map((r) => r.company) },
  { page: "en/cv/index.html", names: cv.en.experience.map((r) => r.company) },
  { page: "index.html", names: jobs.map((j) => j.company) },
  { page: "en/index.html", names: jobs.map((j) => j.company) },
  { page: "about/index.html", names: jobs.map((j) => j.company) },
  { page: "en/about/index.html", names: jobs.map((j) => j.company) },
];

describe("company links", () => {
  test("Chinese and English spellings resolve to the same entry", () => {
    expect(companyUrl("台灣區塊鏈大學聯盟")).toBeUndefined();
    expect(companyUrl("Taiwan Blockchain Academia")).toBeUndefined();
    expect(companyUrl("YuStar")).toBe(companyUrl("YuStar Limit"));
    const names = companies.flatMap((c) => c.names);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const { page, names } of pages) {
    test(`${page}: linked companies point at their site in a new tab, the rest stay plain text`, () => {
      const main = mainOf(page);
      for (const name of new Set(names)) {
        const url = companyUrl(name);
        const anchors = anchorsAround(main, name);
        if (url) {
          expect(anchors.length, `${name} on ${page}`).toBeGreaterThan(0);
          for (const attrs of anchors) {
            expect(attrs).toContain(`href="${url}"`);
            expect(attrs).toContain('target="_blank"');
            expect(attrs).toContain('rel="noreferrer"');
          }
        } else {
          expect(anchors, `${name} on ${page}`).toEqual([]);
          expect(main).toContain(encode(name));
        }
      }
    });
  }

  test("a company with several roles links its heading once on the CV", () => {
    for (const page of ["cv/index.html", "en/cv/index.html"]) {
      expect(anchorsAround(mainOf(page), "TONX")).toHaveLength(1);
    }
  });

  test("company URLs are written only in lib/companies.ts", () => {
    const urls = companies.flatMap((c) => ("url" in c ? [c.url] : []));
    const { stdout } = Bun.spawnSync(["git", "grep", "--untracked", "-l", "-F", ...urls.flatMap((u) => ["-e", u]), "--", "app", "components", "lib"], { cwd: ROOT });
    expect(stdout.toString().trim().split("\n")).toEqual(["lib/companies.ts"]);
  });

  const siteOf = (url) => new URL(url).hostname.replace(/^www\./, "");
  const WORK = join(ROOT, "content", "work");
  const cases = readdirSync(WORK)
    .filter((name) => name.endsWith(".md"))
    .map((name) => matter(readFileSync(join(WORK, name), "utf8")).data);

  test.each(cases.map((c) => [c.slug, c]))("%s: case links to a company site use its lib/companies.ts URL", (slug, c) => {
    const own = companyUrl(c.company);
    if (own) expect(c.links.map((l) => new URL(l.url).href)).toContain(own);
    for (const link of c.links) {
      const company = companies.find((co) => "url" in co && siteOf(co.url) === siteOf(link.url));
      if (company) expect(new URL(link.url).href, `${slug} ${link.label}`).toBe(company.url);
    }
  });
});
