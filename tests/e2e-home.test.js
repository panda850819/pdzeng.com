import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { companyUrl } from "../lib/companies.ts";
import { sourceCardFor, sourceCardFromText } from "../lib/link-preview.ts";
import sources from "../content/writing-sources.json";
import { essayPath } from "../lib/writing.ts";
import { withoutPosts } from "./helpers-posts.js";

const OUT = join(import.meta.dir, "..", "out");

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

// Split in two so the removed About line never sits in the repo as one literal, yet stays guarded
const DROPPED_LINE = "營運的" + "本質就是讓公司活下來";
// Same trick for the retired footer title
const DROPPED_CTA = "缺個會" + "打雜的嗎？來聊聊";

const jsonLdOf = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const SR_ONLY = /<span class="sr-only">[^<]*<\/span>/g;
const NEW_TAB_NOTE = '<span class="sr-only">（開新分頁）</span>';
// The exported HTML of <main>, so header and footer links don't leak into home assertions
const mainOf = (html) => html.slice(html.indexOf('<main id="main-content"'), html.indexOf("</main>")).replace(SR_ONLY, "");
const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<span [^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, "")
    .replace(/<[^>]*>/g, "")
    .replaceAll("&amp;", "&");

const headerOf = (html) => html.slice(html.indexOf('<header class="site-header"'), html.indexOf("</header>"));
const footerOf = (html) => html.slice(html.indexOf('<footer class="foot"'), html.indexOf("</footer>"));

describe("static export of the home page", () => {
  const html = read("index.html");
  const main = mainOf(html);

  test("the first screen is the hero sentence, its chips and the stats line, with no role title", () => {
    const hero = main.slice(main.indexOf('<section class="hero"'), main.indexOf("</section>"));
    expect(textOf(hero)).toContain("Panda Zeng，用 AI 幫公司成長的 Operator。");
    expect(textOf(hero)).toContain("待過TONXYei FinanceWOO Network");
    expect(textOf(hero)).toContain("平常寫Substack和隨口說，也做過開源Murmur");
    for (const href of [...["TONX", "Yei Finance", "WOO Network"].map(companyUrl), "https://github.com/panda850819/murmur", "/writing/", "/substack/"]) {
      expect(hero).toContain(`href="${href}"`);
    }
    expect(hero.indexOf('class="stats"')).toBeGreaterThan(hero.indexOf("Murmur"));
    expect(textOf(main)).not.toContain("Operations Manager");
    expect(main).not.toContain("hero-role");
    expect(main).not.toContain('class="now"');
    expect(hero).not.toContain("<svg");
  });

  test("the hero has no supporting paragraph under the h1", () => {
    const hero = main.slice(main.indexOf('<section class="hero"'), main.indexOf("</section>"));
    expect(hero).not.toContain('class="brief"');
    expect(textOf(hero)).not.toContain("US$22.5M");
  });

  test("the stats line counts Telegram as short posts and Substack as essays", () => {
    const stats = textOf(main.slice(main.indexOf('class="stats"'), main.indexOf("</p>", main.indexOf('class="stats"'))));
    expect(stats).toContain(`${sources.telegram.length} 則短貼`);
    expect(stats).toContain(`${sources.substack.length} 篇長文`);
    expect(stats).toContain("Web3 2018 至今");
  });

  test("the writing section lists the newest 3 Substack essays first, then the newest 3 short posts that read as a headline", () => {
    const writing = main.slice(main.indexOf('aria-labelledby="h-writing"'));
    const newest = (items, n) => [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, n).map((item) => item.url);
    const linksIn = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    const essays = writing.slice(writing.indexOf('class="essays"'), writing.indexOf('class="posts"'));
    const posts = writing.slice(writing.indexOf('class="posts"'));
    expect(linksIn(essays)).toEqual(["/substack/", ...newest(sources.substack, 3).map(essayPath)]);
    const postLinks = linksIn(posts.replace(/<a [^>]*class="src"[^>]*>/g, ""));
    const byDate = newest(sources.telegram, Infinity);
    expect(postLinks[0]).toBe("/writing/");
    expect(postLinks).toHaveLength(4);
    for (const item of posts.split("<li>").slice(1)) {
      const sourceLinks = [...item.matchAll(/<a [^>]*href="([^"]+)"[^>]*class="src"/g)].map((m) => m[1]);
      expect(sourceLinks.length).toBeLessThanOrEqual(1);
      if (sourceLinks.length) expect(sourceLinks[0]).not.toMatch(/^https:\/\/t\.me\/pdzeng_talk\//);
    }
    const positions = postLinks.slice(1).map((url) => byDate.indexOf(url));
    expect(positions.every((at, i) => at >= 0 && (i === 0 || at > positions[i - 1]))).toBe(true);
    const headlines = [...posts.matchAll(/<span class="p"[^>]*>([\s\S]*?)<\/span>/g)].map((m) => textOf(m[1]).trim());
    expect(headlines).toHaveLength(3);
    for (const headline of headlines) {
      expect(headline.length).toBeGreaterThanOrEqual(8);
      expect(headline).not.toMatch(/^https?:\/\//);
    }
    expect(textOf(essays)).toContain("全部 →");
    expect(textOf(posts)).toContain("全部 →");
  });

  test("sections are numbered 01 案例, 02 工作, 03 工作之外, 04 寫作", () => {
    const heads = [...main.matchAll(/<span class="n">(\d+)<\/span><h2[^>]*>([^<]+)<\/h2>/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(heads).toEqual(["01 案例", "02 工作", "03 工作之外", "04 寫作"]);
  });

  test("案例 cards lead with one result and link to the full case on /about/", () => {
    const cases = main.slice(main.indexOf('aria-labelledby="h-cases"'), main.indexOf("</section>", main.indexOf('aria-labelledby="h-cases"')));
    const cards = [...cases.matchAll(/<a href="([^"]+)"><span class="case-result">([^<]+)<\/span>/g)].map((m) => `${m[2]} ${m[1]}`);
    expect(cards).toEqual(["團隊 10 → 50 人 /about/#tonx-ops-from-zero", "月結預計 2 週 → 3–5 天 /about/#yei-ops-with-ai"]);
  });

  test("home head carries the zh positioning title, description, OG and Twitter tags", () => {
    const head = html.slice(0, html.indexOf("</head>"));
    expect(head).toContain("<title>Panda Zeng｜用 AI 幫公司成長的 Operator</title>");
    expect(head).toContain('<meta name="description" content="我是 Panda Zeng，用 AI 幫公司成長的 Operator。在新創做過營運與人資，從零建流程，用 AI 讓團隊少做重複工。這裡記錄工作方法與生活。"/>');
    expect(head).toContain('<meta property="og:title" content="Panda Zeng｜用 AI 幫公司成長的 Operator"/>');
    expect(head).toContain('<meta property="og:locale" content="zh_TW"/>');
    expect(head).toContain('<meta property="og:image:alt" content="Panda Zeng｜用 AI 幫公司成長的 Operator · pdzeng.com"/>');
    expect(head).toContain('<meta name="twitter:title" content="Panda Zeng｜用 AI 幫公司成長的 Operator"/>');
  });

  test("the message section is gone", () => {
    expect(main).not.toContain(DROPPED_LINE);
    expect(main).not.toContain("我做公司營運");
    expect(main).not.toContain('class="message');
    expect(main).not.toContain('class="name-row');
  });

  test("work and off work render from the typed data", () => {
    for (const s of ["Yei Finance", "People &amp; Ops Lead", "WOO Network", "YuStar", "2018–2020", "發動科技 FDC", "COO", "zone 2"]) {
      expect(main).toContain(s);
    }
  });

  test("contact links point at the new handles", () => {
    expect(html).toContain('href="https://t.me/pdzeng"');
    expect(html).toContain('href="https://www.linkedin.com/in/pdzeng/"');
    expect(html).not.toContain('href="https://t.me/pdzeng_talk"');
    expect(html).not.toContain("wei-chieh-tseng");
  });

  test("the job chips show self-hosted company logos and the Murmur chip keeps its letter", () => {
    const chips = [...main.matchAll(/<a [^>]*class="chip"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1]);
    const logoOf = (label) => chips.find((chip) => chip.endsWith(label))?.match(/<img [^>]*src="([^"]+)"/)?.[1];
    expect(logoOf("TONX")).toBe("/logos/tonx.png");
    expect(logoOf("Yei Finance")).toBe("/logos/yei-finance.png");
    expect(logoOf("WOO Network")).toBe("/logos/woo-network.png");
    for (const src of ["/logos/tonx.png", "/logos/yei-finance.png", "/logos/woo-network.png"]) {
      expect(readFileSync(join(OUT, src)).subarray(1, 4).toString()).toBe("PNG");
    }
    const murmur = chips.find((chip) => chip.endsWith("Murmur"));
    expect(murmur).toContain('<span class="mark" aria-hidden="true">M</span>');
    expect(murmur).not.toContain("<img");
    expect(html.match(/<img /g)?.length).toBe(3);
  });

  test("JSON-LD and description are updated", () => {
    const [site] = jsonLdOf(html).filter((node) => node["@type"] === "WebSite");
    expect(site.author).toEqual({ "@type": "Person", "@id": "https://pdzeng.com/#person", name: "Panda Zeng", url: "https://pdzeng.com/" });
    expect(html).toContain("我是 Panda Zeng，用 AI 幫公司成長的 Operator。");
    expect(html).not.toContain("operator, runner, writing about operations and AI");
  });
});

describe("heading outline on every exported page", () => {
  const files = readdirSync(OUT, { recursive: true }).filter((f) => String(f).endsWith(".html"));
  const withFooter = files.filter((f) => read(String(f)).includes('<footer class="foot"'));

  test("covers the pages that render the shared footer", () => {
    expect(withFooter.length).toBeGreaterThan(10);
  });

  for (const rel of withFooter) {
    test(String(rel), () => {
      const html = read(String(rel));
      const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
      levels.reduce((prev, level) => {
        expect(level).toBeLessThanOrEqual(prev + 1);
        return level;
      }, 0);
      expect(html.slice(html.indexOf('<footer class="foot"'))).not.toMatch(/<h[1-6]\b/);
    });
  }
});

describe("every page shares the new header and footer", () => {
  const pages = ["index.html", "work-with-me/index.html", "now/index.html", "about/index.html", "writing/index.html", "substack/index.html", "cv/index.html", "uses/index.html", "projects/index.html"];
  const navLinks = (fragment) => [...fragment.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)/g)].map((m) => `${m[2]} ${m[1]}`);

  for (const rel of pages) {
    test(rel, () => {
      const html = read(rel);
      const header = headerOf(html);
      const topnav = header.slice(header.indexOf('aria-label="主選單"'), header.indexOf("</nav>"));
      expect(html).toContain('class="lockup"');
      expect(navLinks(topnav)).toEqual(["寫作 /substack/", "關於 /about/", "合作方式 /work-with-me/", "Side Projects /projects/", "新聞 https://news.pdzeng.com/"]);
      expect(topnav).toMatch(/href="https:\/\/news\.pdzeng\.com\/" target="_blank" rel="noreferrer">新聞<svg class="icon ext" viewBox="0 0 24 24" aria-hidden="true">.*?<\/svg><span class="sr-only">（開新分頁）<\/span>/);
      expect(header).not.toContain('href="/uses/"');
      expect(header).not.toContain('href="/cv/"');
      expect(html).toContain('id="mnav"');
      expect(html).toContain('class="theme-btn"');
      expect(header).toMatch(/<a class="lang-btn" hrefLang="en" href="\/en\/[^"]*"|<a class="lang-btn" href="\/en\/[^"]*" hrefLang="en"/);
      // the site is zh-Hant first; the menu closes with a real button, not href="#"
      expect(html).toContain('<html lang="zh-Hant"');
      expect(html).toContain('<button type="button" class="close" aria-label="關閉選單">');
      expect(html).not.toContain('class="close" href="#"');
      const ctas = [...html.matchAll(/<a href="([^"]+)" target="_blank" rel="noreferrer" class="cta">([^<]+)<svg class="icon ext"/g)].map((m) => `${m[2]} ${m[1]}`);
      expect(new Set(ctas)).toEqual(new Set(["預約聊聊 https://calendly.com/pdzeng/meetings"]));
      expect(ctas.length).toBe(3);
      expect(html).not.toContain("聯絡我合作");
      expect(html).not.toContain("歡迎聊聊");
      expect(html).not.toContain(DROPPED_CTA);
      const footer = footerOf(html);
      expect(footer).toContain('clip-path="url(#sig-foot)"');
      expect(footer).toContain('<section class="fcta" aria-label="預約聊聊">');
      expect(footer).not.toMatch(/<h[1-6]\b/);
      const fpages = footer.slice(footer.indexOf('class="fcols"'), footer.indexOf("</ul>", footer.indexOf('class="fcols"')));
      expect(navLinks(fpages)).toEqual([
        "首頁 /",
        "寫作 /substack/",
        "關於 /about/",
        "合作方式 /work-with-me/",
        "Side Projects /projects/",
        "新聞 https://news.pdzeng.com/",
        "工具 /uses/",
        "履歷 /cv/",
      ]);
      for (const gone of ["工作、合作，或只是想聊聊，都歡迎。", "Ops Builder"]) expect(html).not.toContain(gone);
      for (const href of ["https://x.com/pdzeng", "https://www.linkedin.com/in/pdzeng/", "https://t.me/pdzeng", "/rss.xml", "https://pdzeng.substack.com/subscribe"]) {
        expect(html).toContain(`href="${href}"`);
      }
    });
  }

  test("every link that opens a new tab says so to screen readers", () => {
    for (const rel of [...pages, "en/index.html", "en/about/index.html"]) {
      const html = read(rel);
      const body = html.slice(html.indexOf("<body"));
      const anchors = [...body.matchAll(/<a [^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1]);
      expect(anchors.length).toBeGreaterThan(5);
      const note = rel.startsWith("en/") ? '<span class="sr-only"> (opens in new tab)</span>' : NEW_TAB_NOTE;
      expect(anchors.filter((inner) => !inner.includes(note))).toEqual([]);
    }
  });

  test("the current page is marked in the header; 寫作 stays current on both tabs and 關於 on the CV", () => {
    const current = (rel) => [...headerOf(read(rel)).matchAll(/<a [^>]*aria-current="page"[^>]*>([^<]+)/g)].map((m) => m[1]);
    expect(current("substack/index.html")).toEqual(["寫作", "寫作"]);
    expect(current("writing/index.html")).toEqual(["寫作", "寫作"]);
    expect(current("about/index.html")).toEqual(["關於", "關於"]);
    expect(current("cv/index.html")).toEqual(["關於", "關於"]);
    expect(current("uses/index.html")).toEqual([]);
  });
});

describe("contact links: email and GitHub", () => {
  const EMAIL_LINK = '<a href="mailto:pandap.d819@gmail.com">Email</a>';

  for (const rel of ["index.html", "en/index.html", "about/index.html", "en/about/index.html"]) {
    test(`${rel} has a plain email link and GitHub in the footer, and neither in the header`, () => {
      const html = read(rel);
      expect(footerOf(html)).toContain(EMAIL_LINK);
      expect(footerOf(html)).toContain('href="https://github.com/panda850819" target="_blank" rel="me noreferrer"');
      expect(headerOf(html)).not.toContain("mailto:");
      expect(headerOf(html)).not.toContain('href="https://github.com/panda850819"');
    });
  }

  for (const rel of ["about/index.html", "en/about/index.html"]) {
    test(`${rel} contact section has the plain email link`, () => {
      const html = read(rel);
      const start = html.indexOf('aria-labelledby="about-contact"');
      expect(html.slice(start, html.indexOf("</section>", start))).toContain(EMAIL_LINK);
    });
  }
});

describe("personal profiles are marked rel=me, and the WalkinCat brand account is not one of them", () => {
  const PERSONAL = ["https://www.instagram.com/panda8.19/", "https://www.threads.com/@panda8.19"];
  const relOf = (html, href) => [...html.matchAll(new RegExp(`<a href="${href.replace(/[.?]/g, "\\$&")}"[^>]*rel="([^"]+)"`, "g"))].map((m) => m[1]);

  for (const rel of ["index.html", "en/index.html", "about/index.html", "en/about/index.html"]) {
    test(`${rel} links Instagram and Threads in the header and footer with rel="me noreferrer"`, () => {
      const html = read(rel);
      for (const href of PERSONAL) {
        const rels = relOf(html, href);
        expect(rels.length).toBeGreaterThanOrEqual(2);
        expect(new Set(rels)).toEqual(new Set(["me noreferrer"]));
      }
      expect(html).not.toContain("instagram.com/walkincat2020");
    });
  }

  for (const rel of ["about/index.html", "en/about/index.html"]) {
    test(`${rel} contact section lists Instagram and Threads`, () => {
      const html = read(rel);
      const contact = html.slice(html.indexOf('aria-labelledby="about-contact"'), html.indexOf("</section>", html.indexOf('aria-labelledby="about-contact"')));
      for (const href of PERSONAL) expect(contact).toContain(`href="${href}" target="_blank" rel="me noreferrer"`);
    });
  }

  for (const rel of ["projects/index.html", "en/projects/index.html"]) {
    test(`${rel} links the WalkinCat brand Instagram beside its card, outside the card link`, () => {
      const main = mainOf(read(rel));
      const item = main.slice(main.indexOf('href="https://walkincat.org/"'), main.indexOf("</li>", main.indexOf('href="https://walkincat.org/"')));
      expect(item).toMatch(/<\/a><a href="https:\/\/www\.instagram\.com\/walkincat2020\/" target="_blank" rel="noreferrer" class="proj-social">Instagram/);
      expect(main).not.toMatch(NESTED_ANCHOR);
    });
  }
});

const NESTED_ANCHOR = /<a\b(?:(?!<\/a>)[\s\S])*<a\b/;
const postRows = (main) => [...main.matchAll(/<div class="post-card[\s\S]*?(?=<\/li>)/g)].map((m) => m[0]);
const hrefsOf = (html) => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&"));

describe("short posts link the post and its source card separately", () => {
  for (const rel of ["writing/index.html", "en/writing/index.html", "index.html", "en/index.html"]) {
    test(`${rel} has no link inside another link`, () => {
      expect(read(rel)).not.toMatch(NESTED_ANCHOR);
    });
  }

  for (const rel of ["writing/index.html", "en/writing/index.html"]) {
    test(`${rel}: each post links Telegram first, then at most one source card that leads elsewhere`, () => {
      const rows = postRows(mainOf(read(rel)));
      expect(rows.length).toBe(24);
      const withCard = rows.filter((row) => row.includes("source-card"));
      expect(withCard.length).toBeGreaterThan(0);
      for (const row of rows) {
        const [post, ...rest] = hrefsOf(row);
        expect(post).toMatch(/^https:\/\/t\.me\/pdzeng_talk\/\d+$/);
        expect(rest.length).toBeLessThanOrEqual(1);
        if (rest.length) expect(rest[0]).not.toBe(post);
      }
    });
  }

  test("image-only posts with a link in their text carry a source card for that link, inlined or paged", () => {
    const imageOnly = sources.telegram.filter((post) => post.preview?.targetUrl === post.url && sourceCardFromText(post.description));
    expect(imageOnly.map((post) => post.id)).toEqual(expect.arrayContaining(["5345", "5347"]));
    const rows = postRows(mainOf(read("writing/index.html")));
    const paged = readdirSync(join(OUT, "writing", "items"))
      .filter((name) => name.endsWith(".json"))
      .flatMap((name) => JSON.parse(read(`writing/items/${name}`)).items);
    for (const post of imageOnly) {
      const card = sourceCardFromText(post.description);
      const row = rows.find((r) => r.includes(`href="${post.url}"`));
      if (row) {
        expect(hrefsOf(row)).toEqual([post.url, card.targetUrl]);
        continue;
      }
      const item = paged.find((p) => p.url === post.url);
      expect(sourceCardFor(item)).toEqual(card);
    }
  });

  test("posts whose link Telegram did not preview carry a source card for that link, inlined or paged", () => {
    const hostOf = (text) => sourceCardFromText(text).siteName;
    const fallback = sources.telegram.filter((post) => !post.preview && sourceCardFromText(post.description));
    expect(fallback.length).toBeGreaterThan(0);
    const rows = postRows(mainOf(read("writing/index.html")));
    const paged = readdirSync(join(OUT, "writing", "items"))
      .filter((name) => name.endsWith(".json"))
      .flatMap((name) => JSON.parse(read(`writing/items/${name}`)).items);
    for (const post of fallback) {
      const row = rows.find((r) => r.includes(`href="${post.url}"`));
      if (row) {
        expect(row).toContain(`>${hostOf(post.description)}</span>`);
        continue;
      }
      const item = paged.find((p) => p.url === post.url);
      expect(item.preview.siteName).toBe(hostOf(post.description));
    }
  });
});

describe("/writing/ is 隨口說", () => {
  const html = read("writing/index.html");
  const main = mainOf(html);

  test("titled 隨口說 on the page", () => {
    expect(textOf(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1])).toBe("隨口說");
  });

  test("lists only Telegram posts and still links the X profile, with no filter bar", () => {
    const sources = new Set([...html.matchAll(/\\"source\\":\\"(\w+)\\"/g)].map((m) => m[1]));
    expect([...sources]).toEqual(["telegram"]);
    expect(main).not.toMatch(/<a [^>]*href="https:\/\/(x|twitter)\.com\/[^"]*\/status\/[^"]*"[^>]*class="post-link"/);
    expect(withoutPosts(main)).not.toMatch(/<a [^>]*href="https:\/\/pdzeng\.substack\.com\//);
    expect(main).not.toContain('aria-label="Filter writing"');
    expect(main).toContain("https://t.me/pdzeng_talk");
    expect(main).toContain("https://x.com/pdzeng");
    const shown = withoutPosts(html.replace(/<script\b[\s\S]*?<\/script>/g, ""));
    for (const word of ["MurmurTalk", "Essays"]) expect(shown).not.toContain(word);
  });

  test("load-more pages /writing/items/1.json onward hold every Telegram post after the 24 inlined in /writing/, newest first, and no X posts", () => {
    const pageCount = readdirSync(join(OUT, "writing", "items")).filter((name) => name.endsWith(".json")).length;
    const pages = Array.from({ length: pageCount }, (_, i) => JSON.parse(read(`writing/items/${i + 1}.json`)).items);
    const items = pages.flat();
    expect(pages.slice(0, -1).every((page) => page.length === 24)).toBe(true);
    expect(items.every((item) => item.source === "telegram" && item.url.startsWith("https://t.me/pdzeng_talk/"))).toBe(true);
    const telegram = [...sources.telegram].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || `telegram:${a.id}`.localeCompare(`telegram:${b.id}`));
    expect(items.map((item) => item.url)).toEqual(telegram.slice(24).map((item) => item.url));
  });

  test("the 隨口說 tab is current and the header's 寫作 opens 文章", () => {
    expect(html).toMatch(/aria-current="page" href="\/writing\/"[^>]*>隨口說</);
    expect(html).toMatch(/aria-current="page" href="\/substack\/"[^>]*>寫作</);
    expect(html).not.toMatch(/href="\/writing\/"[^>]*>寫作</);
  });
});

describe("/substack/ lists 熊貓隨口說", () => {
  const html = read("substack/index.html");
  const main = mainOf(html);

  const items = [...main.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  const hrefOf = (li) => li.match(/href="([^"]+)"/)[1];
  const dateOf = (li) => li.match(/<time[^>]*>([^<]+)<\/time>/)[1];

  test("every Substack essay in writing-sources.json, newest first, numbered from 01", () => {
    expect(items).toHaveLength(sources.substack.length);
    const newest = [...sources.substack].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    expect(items.map(hrefOf)).toEqual(newest.map((e) => essayPath(e.url)));
    expect(items.map((li) => li.match(/class="art-no"[^>]*>(\d+)</)[1])).toEqual(items.map((_, i) => String(i + 1).padStart(2, "0")));
    expect(main).toContain("離職兩個月，那個「到時候」好像來了");
  });

  test("the header shows the essay count and the newest date", () => {
    expect(main).toContain(`${sources.substack.length} 篇`);
    const newest = sources.substack.map((e) => e.publishedAt).sort().at(-1);
    const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Taipei" }).format(new Date(newest));
    expect(main).toContain(`最新 ${day.replaceAll("-", ".")}`);
  });

  test("each essay shows its Taipei date", () => {
    expect(Object.fromEntries(items.map((li) => [hrefOf(li), dateOf(li)]))).toMatchObject({
      "/writing/management-notes-01-one-on-ones/": "2026.10.30",
      "/writing/same-afternoon/": "2026.10.20",
      "/writing/almost-thirty/": "2026.08.18",
      "/writing/pangpang-forever/": "2026.05.23",
      "/writing/harness-2026-04/": "2026.05.03",
      "/writing/busy-but-nothing-done-2026-feb-mar/": "2026.04.06",
      "/writing/2026-01-monthly/": "2026.02.01",
      "/writing/2025-year-in-review/": "2026.01.01",
      "/writing/agile-is-not-agile/": "2023.06.24",
      "/writing/busy-is-not-productive/": "2023.02.21",
    });
    expect(main).toMatch(/datetime="2026-10-20"[^>]*>2026\.10\.20<\/time>/i);
  });

  test("the subscribe link comes before the first essay", () => {
    const subscribe = main.indexOf("到 Substack 訂閱 →");
    expect(subscribe).toBeGreaterThan(-1);
    expect(subscribe).toBeLessThan(main.indexOf("<li"));
  });

  test("no subscriber-only label", () => {
    expect(html).not.toContain("訂閱者" + "限定");
    expect(html).not.toContain("wl-tag");
  });

  test("the header marks 文章 as current", () => {
    expect(html).toMatch(/aria-current="page" href="\/substack\/"|href="\/substack\/" aria-current="page"/);
  });
});

describe("寫作 tabs, status line and dates", () => {
  test("文章 and 隨口說 share one tab switch, 文章 first", () => {
    for (const [rel, current] of [["substack/index.html", "文章"], ["writing/index.html", "隨口說"]]) {
      const main = mainOf(read(rel));
      const tabs = main.slice(main.indexOf('<nav class="wtabs"'), main.indexOf("</nav>"));
      expect([...tabs.matchAll(/href="([^"]+)"[^>]*>([^<]+)/g)].map((m) => `${m[2]} ${m[1]}`)).toEqual(["文章 /substack/", "隨口說 /writing/"]);
      expect(tabs).toContain(`aria-current="page" href="${current === "文章" ? "/substack/" : "/writing/"}"`);
      expect(main.indexOf('class="wtabs"')).toBeLessThan(main.indexOf("<h1"));
    }
  });

  test("the home availability line sits inside the hero and books a call on Calendly", () => {
    const main = mainOf(read("index.html"));
    const hero = main.slice(main.indexOf('class="hero"'), main.indexOf("</section>", main.indexOf('class="hero"')));
    const line = hero.slice(hero.indexOf('<p class="avail"'), hero.indexOf("</p>", hero.indexOf('<p class="avail"')));
    expect(line).not.toBe("");
    expect(main).not.toContain('class="status');
    expect(textOf(line)).toBe("目前開放：營運與 AI 導入，全職、兼職、顧問都可以談。歡迎任何合作機會，預約聊聊。合作方式 →更新於 2026-12-24");
    expect(line).toContain('href="/work-with-me/"');
    expect(line).toMatch(/href="https:\/\/calendly\.com\/pdzeng\/meetings"[^>]*>預約聊聊/);
    const en = mainOf(read("en/index.html"));
    const enLine = en.slice(en.indexOf('<p class="avail"'), en.indexOf("</p>", en.indexOf('<p class="avail"')));
    expect(textOf(enLine)).toMatch(/adoption\. I welcome/);
  });

  test("Yei Finance reads as a finished role on home and /about/", () => {
    for (const rel of ["index.html", "about/index.html", "en/index.html", "en/about/index.html"]) {
      expect(mainOf(read(rel))).toContain("2026.01–08");
      expect(mainOf(read(rel))).not.toMatch(/<time>2026<\/time>/);
    }
  });

  test("the hero logos carry no preload hint into pages that prefetch home", () => {
    for (const img of mainOf(read("index.html")).match(/<img [^>]*class="mark"[^>]*>/g)) expect(img).toContain('fetchPriority="low"');
    for (const rel of ["index.txt", "__next._tree.txt", "about/index.html", "cv/index.html"]) {
      if (existsSync(join(OUT, rel))) expect(read(rel)).not.toMatch(/HL\["\/logos\//);
    }
    expect(read("about/index.html")).not.toMatch(/rel="preload"[^>]*logos/);
  });
});

describe("English pages", () => {
  const EN = ["en/index.html", "en/about/index.html", "en/projects/index.html", "en/substack/index.html", "en/writing/index.html", "en/uses/index.html", "en/now/index.html", "en/cv/index.html"];

  test.each(EN)("%s renders the English chrome and points back to its Chinese twin", (rel) => {
    const html = read(rel);
    const zh = `/${rel.replace(/^en\//, "").replace(/index\.html$/, "")}`;
    const header = html.slice(html.indexOf('<header class="site-header"'), html.indexOf("</header>"));
    expect(header).toContain('lang="en"');
    expect(header).toContain('aria-label="Main"');
    expect(header).toMatch(/>Writing</);
    expect(header).toMatch(new RegExp(`class="lang-btn"[^>]*href="${zh}"|href="${zh}"[^>]*class="lang-btn"`));
    expect(html).toContain(`<link rel="alternate" hrefLang="zh-Hant" href="https://pdzeng.com${zh}"/>`);
    expect(html).toContain(`<link rel="alternate" hrefLang="en" href="https://pdzeng.com/${rel.replace(/index\.html$/, "")}"/>`);
    expect(html).toContain('<meta property="og:locale" content="en_US"/>');
    expect(html).toMatch(/<a href="https:\/\/calendly\.com\/pdzeng\/meetings" target="_blank" rel="noreferrer" class="cta">Book a call<svg/);
    const main = mainOf(html);
    expect(main).toMatch(/^<main[^>]*><div[^>]*><div [^>]*lang="en"/);
  });

  test("every main page in both languages keeps the OG image and its own og:url", () => {
    for (const rel of [...EN, ...EN.map((r) => r.replace(/^en\//, ""))]) {
      const html = read(rel);
      const image = `https://pdzeng.com/${rel.startsWith("en/") ? "en/" : ""}opengraph-image`;
      for (const tag of ['property="og:image"', 'name="twitter:image"']) {
        const url = html.match(new RegExp(`<meta ${tag} content="([^"]*)"/>`))?.[1];
        expect(url?.split("?")[0], `${rel} ${tag}`).toBe(image);
      }
      expect(html, rel).toContain(`<meta property="og:url" content="https://pdzeng.com/${rel.replace(/index\.html$/, "")}"/>`);
    }
  });

  test("Chinese pages name their English twin", () => {
    expect(read("about/index.html")).toContain('<link rel="alternate" hrefLang="en" href="https://pdzeng.com/en/about/"/>');
    expect(read("cv/index.html")).toContain('<link rel="alternate" hrefLang="en" href="https://pdzeng.com/en/cv/"/>');
  });

  test("the sitemap lists both languages and the old /cv/en/ is gone from the build", () => {
    const sitemap = read("sitemap.xml");
    for (const path of ["/en/", "/en/about/", "/en/cv/", "/en/writing/"]) expect(sitemap).toContain(`<loc>https://pdzeng.com${path}</loc>`);
    expect(sitemap).not.toContain("/cv/en/");
    expect(existsSync(join(OUT, "cv/en/index.html"))).toBe(false);
  });

  test("the English home keeps the same structure in English", () => {
    const main = mainOf(read("en/index.html"));
    expect(textOf(main)).toContain("Panda Zeng, an operator who uses AI to help companies grow.");
    expect(textOf(main)).toContain("Open now to full-time");
    const heads = [...main.matchAll(/<span class="n">(\d+)<\/span><h2[^>]*>([^<]+)<\/h2>/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(heads).toEqual(["01 Case studies", "02 Work", "03 Outside work", "04 Writing"]);
  });
});

describe("404", () => {
  const html = read("404.html");
  const main = mainOf(html);

  test("is Traditional Chinese with the site's .cta buttons and an English line", () => {
    expect(main).toContain('lang="zh-Hant"');
    expect(main).toMatch(/<a class="cta" href="\/">回首頁<\/a>/);
    expect(main).toMatch(/<a class="cta cta-ghost" href="\/substack\/">到文章找找<\/a>/);
    expect(main).toContain("This page has moved or never existed.");
    expect(html).not.toContain("blog.pdzeng.com");
    expect(main).not.toContain("Browse writing");
  });
});

describe("about and OG image", () => {
  test("/about/ drops the tooling framing and links /now/", () => {
    const html = readFileSync(join(OUT, "about/index.html"), "utf8");
    expect(html).not.toContain("agent systems");
    expect(html).not.toContain("CLI tools");
    expect(html).not.toContain("Operations ×");
    expect(html).toContain('href="/now/"');
    expect(html).not.toMatch(/href="\/work\/[^"]+"/);
    expect(html).toContain("龐龐");
    expect(html).not.toContain(DROPPED_LINE);
    expect(html).toContain(
      "小到公司裡大大小小的文書。對我來說，營運就是讓公司的人朝著正確的方向，透過觀察大小事件，一步步累積、一步步解決。</p>",
    );
    expect(html).toContain("https://www.linkedin.com/in/pdzeng/");
  });

  test("child pages keep their own og:title instead of the home one", () => {
    expect(read("about/index.html")).toContain('<meta property="og:title" content="關於 · Panda Zeng"/>');
  });

  test("the OG images are 2400×1260 covers, as the pages say", () => {
    for (const [file, page] of [["opengraph-image", "index.html"], ["en/opengraph-image", "en/index.html"]]) {
      const png = readFileSync(join(OUT, file));
      expect(png.subarray(1, 4).toString()).toBe("PNG");
      expect(png.readUInt32BE(16)).toBe(2400);
      expect(png.readUInt32BE(20)).toBe(1260);
      expect(read(page)).toContain('<meta property="og:image:width" content="2400"/>');
      expect(read(page)).toContain('<meta property="og:image:height" content="1260"/>');
    }
  });


});
