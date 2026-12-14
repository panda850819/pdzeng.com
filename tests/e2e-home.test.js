import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { companyUrl } from "../lib/companies.ts";
import { OG_TAGLINE } from "../lib/site-meta.ts";
import sources from "../content/writing-sources.json";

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

const HERO_BRIEF =
  "在新創從零建營運與人資：在 TONX 把團隊從 10 人帶到 50 人，負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週；在 Yei Finance 帶 2 位成員用 AI 跑月結和招募，月結從預計 2 週縮到 3–5 天。";

const HERO_BRIEF_UNBROKEN = ["TONX", "10 人", "50 人", "US$22.5M", "2 個月", "3 週", "Yei Finance", "2 位", "AI", "2 週", "3–5 天"];

// The exported HTML of <main>, so header and footer links don't leak into home assertions
const mainOf = (html) => html.slice(html.indexOf('<main id="main-content"'), html.indexOf("</main>"));
const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<span [^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, "")
    .replace(/<[^>]*>/g, "")
    .replaceAll("&amp;", "&");

describe("static export of the home page", () => {
  const html = read("index.html");
  const main = mainOf(html);

  test("the first screen is the hero sentence, its chips and the stats line, with no role title", () => {
    const hero = main.slice(main.indexOf('<section class="hero"'), main.indexOf("</section>"));
    expect(textOf(hero)).toContain("Panda Zeng，用 AI 幫公司成長的 Operator。");
    expect(textOf(hero)).toContain("待過TONXYei FinanceWOO Network");
    expect(textOf(hero)).toContain("平常寫隨口說和Substack，也做過開源Murmur");
    for (const href of [...["TONX", "Yei Finance", "WOO Network"].map(companyUrl), "https://github.com/panda850819/murmur", "/writing/", "/substack/"]) {
      expect(hero).toContain(`href="${href}"`);
    }
    expect(hero.indexOf('class="stats"')).toBeGreaterThan(hero.indexOf("Murmur"));
    expect(textOf(main)).not.toContain("Operations Manager");
    expect(main).not.toContain("hero-role");
    expect(main).not.toContain('class="now"');
    expect(main).not.toContain("<svg");
  });

  test("the hero paragraph after the h1 states the TONX and Yei results verbatim in server HTML, names and figures unbroken", () => {
    const hero = main.slice(main.indexOf('<section class="hero"'), main.indexOf("</section>"));
    const brief = hero.match(/<p class="brief">([\s\S]*?)<\/p>/)?.[1] ?? "";
    expect(textOf(brief)).toBe(HERO_BRIEF);
    expect([...brief.matchAll(/<span class="nb">([^<]*)<\/span>/g)].map((m) => m[1])).toEqual(HERO_BRIEF_UNBROKEN);
    expect(hero.indexOf('class="brief"')).toBeGreaterThan(hero.indexOf("</h1>"));
    expect(hero.indexOf('class="brief"')).toBeLessThan(hero.indexOf("待過"));
  });

  test("the stats line counts Telegram plus X as short posts and Substack as essays", () => {
    const stats = textOf(main.slice(main.indexOf('class="stats"'), main.indexOf("</p>", main.indexOf('class="stats"'))));
    expect(stats).toContain(`${sources.telegram.length + sources.x.length} 則短貼`);
    expect(stats).toContain(`${sources.substack.length} 篇長文`);
    expect(stats).toContain("Web3 2018 至今");
  });

  test("the writing section lists the newest 3 Substack essays and newest 4 short posts, newest first", () => {
    const writing = main.slice(main.indexOf('aria-labelledby="h-writing"'));
    const newest = (items, n) => [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, n).map((item) => item.url);
    const linksIn = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    const essays = writing.slice(writing.indexOf('class="essays"'), writing.indexOf('class="posts"'));
    const posts = writing.slice(writing.indexOf('class="posts"'));
    expect(linksIn(essays)).toEqual(["/substack/", ...newest(sources.substack, 3)]);
    expect(linksIn(posts)).toEqual(["/writing/", ...newest([...sources.telegram, ...sources.x], 4)]);
    expect(textOf(essays)).toContain("全部 →");
    expect(textOf(posts)).toContain("全部 →");
  });

  test("sections are numbered 01 工作, 02 工作之外, 03 寫作", () => {
    const heads = [...main.matchAll(/<span class="n">(\d+)<\/span><h2[^>]*>([^<]+)<\/h2>/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(heads).toEqual(["01 工作", "02 工作之外", "03 寫作"]);
  });

  test("home head carries the zh positioning title, description, OG and Twitter tags", () => {
    const head = html.slice(0, html.indexOf("</head>"));
    expect(head).toContain("<title>Panda Zeng｜用 AI 幫公司成長的 Operator</title>");
    expect(head).toContain('<meta name="description" content="我是 Panda Zeng，用 AI 幫公司成長的 Operator。在新創做過營運與人資，從 0 建流程，用 AI 讓團隊少做重複工。這裡記錄工作方法與生活。"/>');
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
    const chips = [...main.matchAll(/<a class="chip"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => m[1]);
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
    expect(html).toContain('"alternateName":["熊貓隨口說","Panda Tseng"]');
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
  const pages = ["index.html", "now/index.html", "about/index.html", "writing/index.html", "substack/index.html", "cv/index.html"];

  for (const rel of pages) {
    test(rel, () => {
      const html = read(rel);
      // header
      expect(html).toContain('class="lockup"');
      expect(html).toContain('aria-label="主選單"');
      for (const href of ["/writing/", "/substack/", "/uses/", "/about/", "/cv/"]) expect(html).toContain(`href="${href}"`);
      expect(html.match(/href="\/cv\/"[^>]*>履歷<\/a>/g)?.length).toBe(2);
      expect(html).toContain('id="mnav"');
      expect(html).toContain('class="theme-btn"');
      // the site is zh-Hant first; the menu closes with a real button, not href="#"
      expect(html).toContain('<html lang="zh-Hant"');
      expect(html).toContain('<button type="button" class="close" aria-label="關閉選單">');
      expect(html).not.toContain('class="close" href="#"');
      // footer
      expect(html).toContain('<footer class="foot"');
      expect(html).toContain('clip-path="url(#sig-foot)"');
      const fcta = html.slice(html.indexOf('class="fcta"'), html.indexOf('class="fcols"'));
      expect(html).toContain('<section class="fcta" aria-label="預約聊聊">');
      expect(fcta).not.toContain("fcta-title");
      expect(fcta).not.toContain("<h2");
      expect(fcta).toMatch(/<a class="cta" href="https:\/\/calendly\.com\/pdzeng\/meetings"[^>]*>歡迎聊聊<svg/);
      expect(fcta).not.toContain('class="fcta-note"');
      expect(fcta.replace(/<[^>]*>/g, "")).not.toContain("calendly.com/pdzeng/meetings");
      expect(fcta).not.toContain("聯絡我合作");
      expect(html).toMatch(/<a class="cta" href="https:\/\/t\.me\/pdzeng"[^>]*>聯絡我合作<svg/);
      expect(html).not.toContain(DROPPED_CTA);
      expect(html.slice(html.indexOf('class="fcols"'), html.indexOf("</footer>"))).not.toContain('href="/cv/"');
      for (const gone of ["工作、合作，或只是想聊聊，都歡迎。", "Ops Builder"]) expect(html).not.toContain(gone);
      for (const href of ["https://x.com/pdzeng", "https://www.linkedin.com/in/pdzeng/", "https://t.me/pdzeng", "/rss.xml", "https://pdzeng.substack.com/subscribe"]) {
        expect(html).toContain(`href="${href}"`);
      }
    });
  }

  test("the current page is marked in the header", () => {
    expect(read("uses/index.html")).toMatch(/aria-current="page" href="\/uses\/"|href="\/uses\/" aria-current="page"/);
    expect(read("about/index.html")).toMatch(/aria-current="page" href="\/about\/"|href="\/about\/" aria-current="page"/);
    expect(read("cv/index.html")).toMatch(/aria-current="page" href="\/cv\/"|href="\/cv\/" aria-current="page"/);
  });
});

describe("/writing/ is 隨口說", () => {
  const html = read("writing/index.html");
  const main = mainOf(html);

  test("titled 隨口說 in the page and metadata", () => {
    expect(main).toMatch(/<h1[^>]*>隨口說<\/h1>/);
    expect(html).toContain("<title>隨口說 · Panda Zeng</title>");
    expect(html).toMatch(/<meta property="og:title" content="隨口說 · Panda Zeng"\/>/);
  });

  test("lists only Telegram and X posts, with no filter bar", () => {
    const sources = new Set([...html.matchAll(/\\"source\\":\\"(\w+)\\"/g)].map((m) => m[1]));
    expect([...sources].toSorted()).toEqual(["telegram", "x"]);
    expect(main).not.toMatch(/<a [^>]*href="https:\/\/[^"]*substack\.com/);
    expect(main).not.toContain('aria-label="Filter writing"');
    expect(main).toContain("https://t.me/pdzeng_talk");
    expect(main).toContain("https://x.com/pdzeng");
    for (const word of ["MurmurTalk", "Essays"]) expect(html).not.toContain(word);
  });

  test("the header labels /writing/ as 隨口說 and marks it current", () => {
    expect(html).toMatch(/aria-current="page" href="\/writing\/"[^>]*>隨口說<|href="\/writing\/" aria-current="page"[^>]*>隨口說</);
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
    expect(items.map(hrefOf)).toEqual(newest.map((e) => e.url));
    expect(items[0]).toContain("管理隨筆 #1");
    expect(items.map((li) => li.match(/class="art-no"[^>]*>(\d+)</)[1])).toEqual(items.map((_, i) => String(i + 1).padStart(2, "0")));
    expect(main).toContain("離職兩個月，那個「到時候」好像來了");
  });

  test("the header shows the essay count and the newest date", () => {
    expect(main).toContain(`${sources.substack.length} 篇`);
    expect(main).toContain("最新 2026.10.30");
  });

  test("each essay shows its Taipei date", () => {
    expect(Object.fromEntries(items.map((li) => [hrefOf(li), dateOf(li)]))).toEqual({
      "https://pdzeng.substack.com/p/1-1-on-1": "2026.10.30",
      "https://pdzeng.substack.com/p/ba5": "2026.10.20",
      "https://pdzeng.substack.com/p/29999": "2026.08.18",
      "https://pdzeng.substack.com/p/0af": "2026.05.23",
      "https://pdzeng.substack.com/p/ai-harness": "2026.05.03",
      "https://pdzeng.substack.com/p/fd5": "2026.04.06",
      "https://pdzeng.substack.com/p/01": "2026.02.01",
      "https://pdzeng.substack.com/p/2025": "2026.01.01",
      "https://pdzeng.substack.com/p/6cd": "2023.06.24",
      "https://pdzeng.substack.com/p/478": "2023.02.21",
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

  test("the OG image is a 1200×630 PNG", () => {
    const png = readFileSync(join(OUT, "opengraph-image"));
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});

// Code points mapped by a TrueType font's Unicode cmap (formats 4 and 12 are all pyftsubset emits)
function cmapCodePoints(buf) {
  const tables = buf.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < tables; i++) {
    const rec = 12 + i * 16;
    if (buf.toString("latin1", rec, rec + 4) === "cmap") cmap = buf.readUInt32BE(rec + 8);
  }
  const points = new Set();
  const subtables = buf.readUInt16BE(cmap + 2);
  for (let i = 0; i < subtables; i++) {
    const sub = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4);
    const format = buf.readUInt16BE(sub);
    if (format === 4) {
      const segX2 = buf.readUInt16BE(sub + 6);
      const ends = sub + 14;
      const starts = ends + segX2 + 2;
      for (let s = 0; s < segX2; s += 2) {
        const end = buf.readUInt16BE(ends + s);
        for (let c = buf.readUInt16BE(starts + s); c <= end && c !== 0xffff; c++) points.add(c);
      }
    } else if (format === 12) {
      const groups = buf.readUInt32BE(sub + 12);
      for (let g = 0; g < groups; g++) {
        const at = sub + 16 + g * 12;
        for (let c = buf.readUInt32BE(at); c <= buf.readUInt32BE(at + 4); c++) points.add(c);
      }
    }
  }
  return points;
}

describe("OG image font", () => {
  const FONTS = join(import.meta.dir, "..", "assets", "fonts");

  test("the bundled subset covers every character the OG image draws, so next/og never fetches a font", () => {
    const points = cmapCodePoints(readFileSync(join(FONTS, "NotoSansTC-og-subset.ttf")));
    const missing = [...new Set(["Panda Zeng", "pdzeng.com", OG_TAGLINE].join(""))].filter((ch) => !points.has(ch.codePointAt(0)));
    expect(missing).toEqual([]);
  });

  test("the font ships with its OFL licence", () => {
    expect(readFileSync(join(FONTS, "OFL.txt"), "utf8")).toContain("SIL Open Font License, Version 1.1");
  });

  test("the OG route reads the bundled font instead of relying on next/og's network fallback", () => {
    const src = readFileSync(join(import.meta.dir, "..", "app", "opengraph-image.tsx"), "utf8");
    expect(src).toContain("assets/fonts/NotoSansTC-og-subset.ttf");
    expect(src).toMatch(/fonts: \[\{ name: "Noto Sans TC"/);
  });
});
