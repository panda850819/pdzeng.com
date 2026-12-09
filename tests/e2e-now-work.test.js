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

  test("/now/ is current and no longer mentions case studies", () => {
    const html = read(PAGES.now);
    expect(html).toMatch(/<h1[^>]*>現在<span class="page-tagline">/);
    expect(html).toContain("更新於 2026-12");
    for (const s of ["找下一份工作", "2027 渣打馬", "英文", "AI 團隊", "投資"]) expect(html).toContain(s);
    expect(html).toContain('href="/uses/"');
    expect(html).not.toContain("案例");
  });

  test("400M+ is never attributed to Panda personally", () => {
    for (const rel of Object.values(PAGES)) {
      expect(read(rel)).not.toMatch(/我(個人)?管理\s*400M/);
    }
  });
});
