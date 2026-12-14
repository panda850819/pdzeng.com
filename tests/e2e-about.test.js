import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import matter from "gray-matter";
import { join } from "node:path";
import { jobs } from "../lib/home-data.ts";
import { socials } from "../lib/site-links.ts";
import { POSITIONING } from "../lib/site-meta.ts";
import sources from "../content/writing-sources.json";

const FILE = join(import.meta.dir, "..", "out", "about", "index.html");

const html = () => {
  if (!existsSync(FILE)) throw new Error(`${FILE} is missing — run \`bun run build\` before \`bun test\`.`);
  return readFileSync(FILE, "utf8");
};
const main = () => {
  const page = html();
  return page.slice(page.indexOf('<main id="main-content"'), page.indexOf("</main>"));
};
const sectionOf = (id) => {
  const m = main();
  const start = m.lastIndexOf("<section", m.indexOf(`id="${id}"`));
  return m.slice(start, m.indexOf("</section>", start));
};
const textOf = (fragment) => fragment.replace(/<span class="sr-only">[^<]*<\/span>/g, "").replace(/<!-- -->/g, "").replace(/<[^>]*>/g, "").replaceAll("&amp;", "&").replaceAll("&#x26;", "&");

describe("/about/ layout", () => {
  test("the positioning line sits right under the H1", () => {
    expect(main()).toMatch(new RegExp(`關於 Panda<span class="page-tagline">${POSITIONING}</span></h1>`));
  });

  test("the first paragraph is the enlarged lead", () => {
    expect(main()).toContain('<p class="about-lead">我是 Panda，Panda Zeng');
    expect(main().match(/class="about-lead"/g)).toHaveLength(1);
  });

  test("the career list follows the home 工作 data, newest first", () => {
    const items = [...sectionOf("about-career").matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => textOf(m[1]));
    expect(items).toEqual(jobs.map((job) => `${job.period}${job.company}${job.role}`));
    expect(sectionOf("about-career")).toContain('href="/cv/"');
  });

  test("the CV is one obvious click under the title", () => {
    const m = main();
    const cv = m.slice(m.indexOf('<p class="about-cv">'), m.indexOf("</p>", m.indexOf('<p class="about-cv">')));
    expect(cv).toMatch(/<a class="cta cta-ghost" href="\/cv\/">看履歷 →<\/a>/);
    expect(m.indexOf('class="about-cv"')).toBeLessThan(m.indexOf('class="about-body"'));
  });

  test("key facts are computed from the writing snapshot and the TONX case", () => {
    const facts = textOf(sectionOf("about-facts"));
    const shortPosts = sources.telegram.length + sources.x.length;
    expect(facts).toContain(`隨口說短貼${shortPosts}則`);
    expect(facts).toContain(`Substack 長文${sources.substack.length}篇`);
    expect(facts).toContain("進入 Web32018年");
    expect(facts).toContain("TONX 團隊10 → 50人");
  });

  test("the cases section sits between the intro and the key facts", () => {
    const m = main();
    expect(m.indexOf('id="about-career"')).toBeLessThan(m.indexOf('id="cases"'));
    expect(m.indexOf('id="cases"')).toBeLessThan(m.indexOf('id="about-facts"'));
    expect(textOf(sectionOf("cases"))).toStartWith("案例");
  });

  const WORK = join(import.meta.dir, "..", "content", "work");
  const cases = readdirSync(WORK)
    .filter((name) => name.endsWith(".md"))
    .map((name) => matter(readFileSync(join(WORK, name), "utf8")))
    .sort((a, b) => a.data.order - b.data.order);

  test("both cases are anchored, in order", () => {
    expect(cases.map((c) => c.data.slug)).toEqual(["tonx-ops-from-zero", "yei-ops-with-ai"]);
    const anchors = [...sectionOf("cases").matchAll(/<article [^>]*id="([^"]+)"/g)].map((m) => m[1]);
    expect(anchors).toEqual(cases.map((c) => c.data.slug));
  });

  test.each(cases.map((c) => [c.data.slug, c]))("%s renders its full case file", (slug, c) => {
    const section = sectionOf("cases");
    const start = section.indexOf(`id="${slug}"`);
    const article = section.slice(start, section.indexOf("</article>", start));
    const text = textOf(article);
    for (const field of ["title", "summary", "company", "role", "period"]) expect(text).toContain(c.data[field]);
    const lines = c.content.split("\n").map((line) => line.replace(/^#+\s*/, "").trim()).filter(Boolean);
    expect(lines.length).toBeGreaterThan(5);
    for (const line of lines) expect(text).toContain(line);
    for (const link of c.data.links) expect(article).toContain(`href="${link.url}"`);
    expect(article).not.toMatch(/<h[12][\s>]/);
  });

  test("contact is its own section with every social link", () => {
    const contact = sectionOf("about-contact");
    for (const social of socials) expect(contact).toContain(`href="${social.href}"`);
  });

  test("no italics on the page body", () => {
    expect(main()).not.toMatch(/<(i|em)[\s>]/);
  });
});
