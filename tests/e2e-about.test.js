import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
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
const textOf = (fragment) => fragment.replace(/<!-- -->/g, "").replace(/<[^>]*>/g, "").replaceAll("&amp;", "&");

describe("/about/ layout", () => {
  test("the positioning line sits right under the H1", () => {
    expect(main()).toMatch(new RegExp(`關於 Panda<span class="about-tagline">${POSITIONING}</span></h1>`));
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

  test("key facts are computed from the writing snapshot and the TONX case", () => {
    const facts = textOf(sectionOf("about-facts"));
    const shortPosts = sources.telegram.length + sources.x.length;
    expect(facts).toContain(`隨口說短貼${shortPosts}則`);
    expect(facts).toContain(`Substack 長文${sources.substack.length}篇`);
    expect(facts).toContain("進入 Web32018年");
    expect(facts).toContain("TONX 團隊10 → 50人");
  });

  test("contact is its own section with every social link", () => {
    const contact = sectionOf("about-contact");
    for (const social of socials) expect(contact).toContain(`href="${social.href}"`);
  });

  test("no italics on the page body", () => {
    expect(main()).not.toMatch(/<(i|em)[\s>]/);
  });
});
