import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { PERSON_ID, personJsonLd } from "../lib/json-ld";
import { llmsTxt } from "../lib/llms";
import { prices, pricesUpdatedAt } from "../lib/ai-cost/prices";
import { CALCULATOR, questionPath, questions } from "../lib/ai-cost/questions";
import { AVAILABILITY } from "../lib/home-data";
import { nowByLocale, nowUpdated } from "../lib/now-data";
import { essayPath } from "../lib/writing";
import { CF_BEACON_TOKEN, GA_MEASUREMENT_ID } from "../lib/site-meta";
import essaySlugs from "../lib/essay-slugs.json";
import substackOriginals from "../lib/substack-originals.json";
import sources from "../content/writing-sources.json";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out");
const SITE = "https://pdzeng.com";

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const jsonLdOf = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const ofType = (html, type) => jsonLdOf(html).filter((node) => node["@type"] === type);

describe("Person JSON-LD on home and /about/", () => {
  test.each(["index.html", "about/index.html"])("%s", (rel) => {
    const people = ofType(read(rel), "Person");
    expect(people).toHaveLength(1);
    const [person] = people;
    expect(person["@context"]).toBe("https://schema.org");
    expect(person["@id"]).toBe(`${SITE}/#person`);
    expect(person.name).toBe("Panda Zeng");
    expect(person.alternateName).toEqual(["Panda Tseng", "WEI-CHIEH TSENG", "熊貓隨口說"]);
    expect(person.jobTitle).toBe("Operator");
    expect(person.sameAs.length).toBeGreaterThan(0);
    for (const url of person.sameAs) expect(url).toMatch(/^https:\/\//);
    expect(person.sameAs).toEqual(
      expect.arrayContaining([
        "https://www.linkedin.com/in/pdzeng/",
        "https://x.com/pdzeng",
        "https://pdzeng.substack.com/",
        "https://github.com/panda850819",
        "https://t.me/pdzeng",
        "https://www.instagram.com/panda8.19/",
        "https://www.threads.com/@panda8.19",
      ]),
    );
    expect(person.sameAs.filter((url) => url.includes("walkincat2020"))).toEqual([]);
    expect(JSON.stringify(person)).not.toContain("pandap.d819@gmail.com");
  });

  test("/about/ ties the two case sections to the Person", () => {
    const [person] = ofType(read("about/index.html"), "Person");
    expect(person.subjectOf.map((c) => c.url)).toEqual([
      `${SITE}/about/#tonx-ops-from-zero`,
      `${SITE}/about/#yei-ops-with-ai`,
    ]);
    expect(person.subjectOf.map((c) => c.about.name)).toEqual(["TONX", "Yei Finance"]);
    expect(ofType(read("index.html"), "Person")[0].subjectOf).toBeUndefined();
  });

  test("the person id is the same constant the helper exports", () => {
    expect(PERSON_ID).toBe(`${SITE}/#person`);
    expect(personJsonLd["@id"]).toBe(PERSON_ID);
  });
});

describe("AI cost tools JSON-LD", () => {
  const faqOf = (html) => {
    const faqs = ofType(html, "FAQPage");
    expect(faqs).toHaveLength(1);
    return faqs[0].mainEntity.map((q) => ({ name: q.name, text: q.acceptedAnswer.text }));
  };

  test("the calculator is a free WebApplication by the site's person, dated by the price check", () => {
    const [app] = ofType(read("tools/ai-cost/index.html"), "WebApplication");
    expect(app).toMatchObject({
      name: CALCULATOR.title,
      url: `${SITE}${CALCULATOR.path}`,
      operatingSystem: "Any",
      inLanguage: "zh-TW",
      offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
      author: { "@id": PERSON_ID },
      dateModified: pricesUpdatedAt,
    });
    expect(app.aggregateRating).toBeUndefined();
    expect(app.review).toBeUndefined();
  });

  test("the calculator's FAQPage carries all five questions with their computed answers", () => {
    expect(faqOf(read("tools/ai-cost/index.html"))).toEqual(questions.map((q) => ({ name: q.question, text: q.answer(prices) })));
  });

  test.each(questions.map((q) => [q.slug, q]))("%s has a FAQPage with its one question", (_, q) => {
    expect(faqOf(read(`${questionPath(q).slice(1)}index.html`))).toEqual([{ name: q.question, text: q.answer(prices) }]);
  });
});

describe("/writing/ and /substack/ metadata", () => {
  const metaOf = (rel) => {
    const html = read(rel);
    const content = (attr) => html.match(new RegExp(`<meta ${attr} content="([^"]*)"`))?.[1];
    return {
      title: html.match(/<title>([^<]*)<\/title>/)[1],
      description: content('name="description"'),
      ogTitle: content('property="og:title"'),
      ogDescription: content('property="og:description"'),
    };
  };
  const pages = ["writing/index.html", "substack/index.html", "en/writing/index.html", "en/substack/index.html"];
  const metas = pages.map(metaOf);

  test("the four pages have four different titles and descriptions, repeated in Open Graph", () => {
    expect(new Set(metas.map((m) => m.title)).size).toBe(4);
    expect(new Set(metas.map((m) => m.description)).size).toBe(4);
    for (const m of metas) expect({ title: m.ogTitle, description: m.ogDescription }).toEqual({ title: m.title, description: m.description });
  });

  test("each title says what the reader gets, the same in both languages", () => {
    expect(metas.map((m) => m.title)).toEqual([
      "隨口說：AI 工具、工作與生活的短貼 · Panda Zeng",
      "文章：管理、工作與 AI 的長文 · Panda Zeng",
      "Notes: short posts on AI tools, work and life · Panda Zeng",
      "Essays: long reads on management, work and AI · Panda Zeng",
    ]);
  });
});

const htmlPages = (rel = "") =>
  readdirSync(join(OUT, rel), { withFileTypes: true }).flatMap((d) => {
    const path = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) return htmlPages(path);
    return d.name.endsWith(".html") ? [path] : [];
  });

describe("analytics in the production build", () => {
  test("every exported HTML page loads gtag once, with the site's measurement id", () => {
    const pages = htmlPages();
    expect(pages.length).toBeGreaterThan(0);
    for (const rel of pages) {
      const html = read(rel);
      const src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      const ids = [...new Set(html.match(/gtag\/js\?id=G-[A-Z0-9]+/g))];
      const scripts = html.split(`\\"src\\":\\"${src}\\"`).length - 1;
      const preloads = html.split(`<link rel="preload" href="${src}" as="script"/>`).length - 1;
      const configs = (html.match(new RegExp(`gtag\\(\\\\*"config\\\\*",\\\\*"${GA_MEASUREMENT_ID}\\\\*"\\)`, "g")) ?? []).length;
      expect({ rel, ids, scripts, preloads, configs }).toEqual({ rel, ids: [`gtag/js?id=${GA_MEASUREMENT_ID}`], scripts: 1, preloads: 1, configs: 1 });
    }
  });

  test("every exported HTML page loads the Cloudflare beacon once, with the site token", () => {
    const beacon = "https://static.cloudflareinsights.com/beacon.min.js";
    for (const rel of htmlPages()) {
      const html = read(rel);
      const scripts = html.split(`\\"src\\":\\"${beacon}\\"`).length - 1;
      const preloads = html.split(`<link rel="preload" href="${beacon}" as="script"/>`).length - 1;
      const tokens = [...new Set(html.match(/token\\*":\\*"[0-9a-f]{32}/g)?.map((m) => m.slice(-32)))];
      expect({ rel, scripts, preloads, tokens }).toEqual({ rel, scripts: 1, preloads: 1, tokens: [CF_BEACON_TOKEN] });
    }
  });
});

describe("llms.txt reflects the current site", () => {
  const llms = () => read("llms.txt");

  test("Profiles lists Instagram and Threads, and not the WalkinCat brand account", () => {
    const profiles = llms().match(/^- Profiles: (.+)$/m)[1].split(" · ");
    expect(profiles).toEqual(expect.arrayContaining(["https://www.instagram.com/panda8.19/", "https://www.threads.com/@panda8.19"]));
    expect(profiles.filter((url) => url.includes("walkincat2020"))).toEqual([]);
  });

  test("lists the contact email on one line", () => {
    expect(llms().match(/^.*pandap\.d819@gmail\.com.*$/gm)).toEqual(["- Contact email: pandap.d819@gmail.com"]);
  });

  test("is served from the build", () => {
    expect(llms()).toBe(llmsTxt());
  });

  test("the Now line says what the home page and /now/ say: full-time, part-time or advisory, and every Now item", () => {
    const line = llms().match(/^- Now: (?!https:)(.+)$/m)[1];
    expect(line.startsWith(AVAILABILITY.en.text)).toBe(true);
    expect(line).toContain(`(${nowUpdated})`);
    expect(line.split(" lists: ")[1]).toBe(`${nowByLocale.en.map((item) => item.title).join("; ")}.`);
    for (const text of [line, AVAILABILITY.en.text, nowByLocale.en[0].detail]) expect(text).toMatch(/full-time, part-time or advisory/i);
    for (const text of [AVAILABILITY.zh.text, nowByLocale.zh[0].detail]) expect(text).toContain("全職、兼職、顧問都可以談");
  });

  test("lists every Substack essay from writing-sources.json, newest first, by its page on this site and its Substack original", () => {
    const listed = [...llms().matchAll(/^- .+ \((\d{4}-\d{2}-\d{2})\): (https:\/\/pdzeng\.com\/writing\/\S+\/) \(Substack: (https:\/\/pdzeng\.substack\.com\/p\/\S+)\)$/gm)];
    const expected = [...sources.substack].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    expect(listed.map((m) => m[3])).toEqual(expected.map((a) => a.url));
    expect(listed.map((m) => m[2])).toEqual(expected.map((a) => `${SITE}${essayPath(a.url)}`));
    const dates = listed.map((m) => m[1]);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  test("a new Substack entry shows up first in the generated list", () => {
    const fresh = { title: "新文章", url: "https://pdzeng.substack.com/p/new", publishedAt: "2099-01-01T00:00:00.000Z" };
    const text = llmsTxt([...sources.substack, fresh]);
    expect(text).toContain(
      "Index on this site: https://pdzeng.com/substack/\n\n- 新文章 (2099-01-01): https://pdzeng.com/writing/new/ (Substack: https://pdzeng.substack.com/p/new)\n",
    );
  });

  test("Tools lists the calculator and each question page", () => {
    const section = llms().split("## Tools")[1].split("## Citation")[0];
    for (const path of [CALCULATOR.path, ...questions.map(questionPath)]) expect(section).toContain(`${SITE}${path}\n`);
  });

  test("has the required sections", () => {
    for (const heading of [
      "# Panda Zeng",
      "## Person",
      "## Long-form essays",
      "## Key pages",
      "## Tools",
      "## Citation",
    ]) {
      expect(llms()).toContain(heading);
    }
  });

  test("names, pronoun, Substack origin and WalkinCat status", () => {
    const text = llms();
    for (const s of ["Panda Zeng", "Panda Tseng", "WEI-CHIEH TSENG", "he/him", "pdzeng.substack.com", "still running"]) {
      expect(text).toContain(s);
    }
    expect(text).toMatch(/Long-form essays are on this site, each at its own page under https:\/\/pdzeng\.com\/writing\/; they are first published on Substack \(pdzeng\.substack\.com\)/);
    expect(text).toContain('Cite an essay by its page on this site: Panda Zeng, "<title>", 熊貓隨口說, https://pdzeng.com/writing/<slug>/');
  });

  test("lists every Substack essay and key URL", () => {
    const text = llms();
    const urls = [
      ...sources.substack.map((a) => a.url),
      ...Object.values(substackOriginals),
      ...Object.keys(substackOriginals).map((slug) => `${SITE}/writing/${slug}/`),
      ...Object.keys(essaySlugs).map((slug) => `${SITE}/writing/${slug}/`),
      `${SITE}/now/`,
      `${SITE}/work-with-me/`,
      `${SITE}/projects/`,
      `${SITE}/substack/`,
      `${SITE}/rss.xml`,
    ];
    for (const url of urls) expect(text).toContain(url);
    expect(text).not.toContain(`${SITE}/work/`);
  });

  test("points case studies at the /about/ anchors, not a page of their own", () => {
    const text = llms();
    expect(text).toContain("https://pdzeng.com/about/#cases");
    expect(text).toMatch(/^- TONX case .*: https:\/\/pdzeng\.com\/about\/#tonx-ops-from-zero$/m);
    expect(text).toMatch(/^- Yei Finance case .*: https:\/\/pdzeng\.com\/about\/#yei-ops-with-ai$/m);
    expect(text).not.toMatch(/case studies[^.]*live here/i);
  });

  test("drops the outdated themes", () => {
    const text = llms().toLowerCase();
    for (const stale of [
      "quantitative trading",
      "token creation",
      "arbitrage",
      "passive income",
      "wallet setup",
      "smart contracts",
      "defi strategies",
      "astro",
    ]) {
      expect(text).not.toContain(stale);
    }
  });
});

describe("expired sponsored posts stay unpublished", () => {
  const dir = join(ROOT, "content", "writing");
  const posts = readdirSync(dir)
    .filter((n) => n.endsWith(".md"))
    .map((n) => ({ file: n, ...matter(readFileSync(join(dir, n), "utf8")) }));
  const sponsored = posts.filter(
    ({ data, content }) =>
      (data.tags ?? []).some((t) => String(t).toLowerCase().includes("matrixport")) ||
      /bitgin/i.test(`${data.title ?? ""}\n${content}`),
  );

  test("the guard has posts to watch", () => {
    expect(sponsored.length).toBeGreaterThan(0);
  });

  test.each(sponsored.map((p) => [p.file, p.data.draft]))("%s keeps draft: true", (file, draft) => {
    if (draft !== true) {
      throw new Error(
        `${file} 是過期工商文（matrixport／BitGin），改成上線前必須先加過期橫幅＋noindex，並同步更新這個測試。`,
      );
    }
  });
});
