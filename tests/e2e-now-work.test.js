import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dir, "..", "out");
const PAGES = {
  now: "now/index.html",
  home: "index.html",
  about: "about/index.html",
};

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

describe("static export of /now, with /work/ closed", () => {
  test("/work/ and its case pages are not exported", () => {
    expect(existsSync(join(OUT, "work"))).toBe(false);
  });

  test("no page links to /work/", () => {
    for (const rel of Object.values(PAGES)) {
      expect(read(rel)).not.toContain('href="/work/');
    }
  });

  test("/now/ shows its update date and sends previous roles to the CV", () => {
    const html = read(PAGES.now);
    expect(html).toContain("更新於 2026-10");
    expect(html).toContain('href="/cv/"');
    expect(html).toContain("https://x.com/pandazeng1");
    expect(html).toContain("https://t.me/pdzeng\"");
  });

  test("400M+ is never attributed to Panda personally", () => {
    for (const rel of Object.values(PAGES)) {
      expect(read(rel)).not.toMatch(/我(個人)?管理\s*400M/);
    }
  });
});
