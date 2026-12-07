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

const strings = usesSections.flatMap((s) => [s.id, s.title, s.label, s.intro, ...s.items.flatMap((i) => [i.name, i.alias ?? "", i.use])]);

describe("uses data", () => {
  test("has the four sections, each with at least one item", () => {
    expect(usesSections.map((s) => s.id)).toEqual(["infra", "dev", "team", "daily"]);
    for (const s of usesSections) expect(s.items.length).toBeGreaterThan(0);
  });

  test("every item says what it is for in exactly one sentence", () => {
    for (const item of usesSections.flatMap((s) => s.items)) {
      expect(item.use).toMatch(/^[^。！？\n]+。$/);
    }
  });

  test("the CEO drawer is titled 執行長 only", () => {
    const ceo = usesSections.find((s) => s.id === "team")?.items.find((i) => i.name === "執行長");
    expect(ceo).toBeDefined();
    expect(ceo?.alias).toBeUndefined();
    expect(`${ceo?.name}${ceo?.alias ?? ""}${ceo?.use}`).not.toMatch(/Elon/i);
  });

  test.each(FORBIDDEN.map((r) => [String(r), r]))("never mentions %s", (_, pattern) => {
    expect(strings.filter((s) => pattern.test(s))).toEqual([]);
  });
});

describe("static export of /uses/", () => {
  const html = read("uses/index.html");

  test("every drawer is a button wired to a panel that exists in the markup", () => {
    const buttons = [...html.matchAll(/<button[^>]*class="drawer-front"[^>]*>/g)].map((m) => m[0]);
    const total = usesSections.reduce((n, s) => n + s.items.length, 0);
    expect(buttons.length).toBe(total);
    for (const b of buttons) {
      expect(b).toContain('aria-expanded="false"');
      const target = b.match(/aria-controls="([^"]+)"/)?.[1];
      expect(target).toBeTruthy();
      expect(html).toContain(`id="${target}"`);
    }
  });

  test("panel text ships in the HTML and each section is labelled by its h2", () => {
    for (const s of usesSections) {
      expect(html).toContain(`aria-labelledby="uses-${s.id}"`);
      expect(html).toMatch(new RegExp(`<h2 id="uses-${s.id}"`));
      for (const item of s.items) expect(html).toContain(item.use);
    }
    expect(html).not.toMatch(/Elon/i);
  });

  test("is in the sitemap and linked from the footer", () => {
    expect(read("sitemap.xml")).toContain("<loc>https://pdzeng.com/uses/</loc>");
    expect(read("index.html")).toContain('href="/uses/"');
  });
});
