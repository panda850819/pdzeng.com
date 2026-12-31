import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { usesSections } from "@/lib/uses-data";

const OUT = join(import.meta.dir, "..", "out");

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const FORBIDDEN = [
  /panda-lab/i,
  /panda-vps/i,
  /100\./,
  /@/,
  /\$/,
  /\bUSD\b/i,
  /\bTWD\b/i,
  /plika/i,
  /kidneypal/i,
  /personal-infra/i,
  /wave-archive/i,
  /token/i,
  /key/i,
  /secret/i,
  /password/i,
  /\b\d{1,3}(\.\d{1,3}){3}\b/,
  /\d\s*(元|萬|美元|美金|台幣|塊)/,
];

const CEO_REAL_NAME = /Elon/i;

const visibleTextOf = (html) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]*>/g, "");

const strings = usesSections.flatMap((s) => [s.id, s.title, s.intro, ...s.items.flatMap((i) => [i.name, i.alias ?? "", i.use])]);

describe("uses data", () => {
  test("has the four sections with Chinese titles, each with at least one item", () => {
    expect(usesSections.map((s) => s.id)).toEqual(["infra", "dev", "team", "daily"]);
    for (const s of usesSections) expect(s.title).toMatch(/[\u4e00-\u9fff]/);
    for (const s of usesSections) expect(s.items.length).toBeGreaterThan(0);
  });

  test("every item says what it is for in exactly one sentence", () => {
    for (const item of usesSections.flatMap((s) => s.items)) {
      expect(item.use).toMatch(/^[^。！？\n]+。$/);
    }
  });

  test("the CEO item is titled 執行長 only", () => {
    const ceo = usesSections.find((s) => s.id === "team")?.items.find((i) => i.name === "執行長");
    expect(ceo).toBeDefined();
    expect(ceo?.alias).toBeUndefined();
    expect(`${ceo?.name}${ceo?.alias ?? ""}${ceo?.use}`).not.toMatch(CEO_REAL_NAME);
  });

  test.each(FORBIDDEN.map((r) => [String(r), r]))("never mentions %s", (_, pattern) => {
    expect(strings.filter((s) => pattern.test(s))).toEqual([]);
  });
});

describe("the CEO name guard on page HTML", () => {
  const pageWith = (tile) =>
    `<head><title>Uses</title><script src="/_next/static/chunks/0eLon1.js" async=""></script></head><body><p class="uses-use">${tile}</p><script>self.__next_f.push([1,"0:{\\"b\\":\\"03h2Hwi7JPSW40uwELoN1\\"}"])</script></body>`;

  test("ignores a random build ID and chunk name that happen to spell it", () => {
    expect(visibleTextOf(pageWith("管公司。"))).not.toMatch(CEO_REAL_NAME);
  });

  test.each(["由 Elon 管公司。", "由 elon 管公司。", "由 <b>El</b>on 管公司。", "由 El<!-- -->on 管公司。"])("catches it written on the page: %s", (tile) => {
    expect(visibleTextOf(pageWith(tile))).toMatch(CEO_REAL_NAME);
  });
});

describe("static export of /uses/", () => {
  const html = read("uses/index.html");

  test("shows every item as static text with nothing to open", () => {
    expect(html).not.toMatch(/<button[^>]*(aria-expanded|drawer)/);
    expect(html).not.toContain("全部拉開");
    const tiles = html.match(/<li class="uses-tile"/g) ?? [];
    expect(tiles.length).toBe(usesSections.reduce((n, s) => n + s.items.length, 0));
  });

  test("item text ships in the HTML and each section is labelled by its Chinese h2", () => {
    for (const s of usesSections) {
      expect(html).toContain(`aria-labelledby="uses-${s.id}"`);
      expect(html).toMatch(new RegExp(`<h2 id="uses-${s.id}"[^>]*>${s.title}</h2>`));
      for (const item of s.items) expect(html).toContain(item.use);
    }
    expect(visibleTextOf(html)).toContain(usesSections[0].items[0].use);
    expect(visibleTextOf(html)).not.toMatch(CEO_REAL_NAME);
  });

  test("items with an official site link out to it in a new tab; the rest stay plain text", () => {
    const items = usesSections.flatMap((s) => s.items);
    const linked = items.filter((i) => i.href);
    expect(linked.map((i) => i.name)).toEqual(expect.arrayContaining(["Cloudflare", "Tailscale"]));
    for (const i of linked) {
      expect(i.href).toMatch(/^https:\/\//);
      expect(html).toContain(`href="${i.href}" target="_blank" rel="noreferrer"`);
    }
    expect(items.find((i) => i.name === "VPS")?.href).toBeUndefined();
    expect(items.find((i) => i.name === "執行長")?.href).toBeUndefined();
  });

  test("is in the sitemap and linked from the footer", () => {
    expect(read("sitemap.xml")).toContain("<loc>https://pdzeng.com/uses/</loc>");
    expect(read("index.html")).toContain('href="/uses/"');
  });
});
