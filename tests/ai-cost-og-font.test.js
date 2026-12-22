import { describe, expect, test } from "bun:test";
import { readFileSync, statSync } from "node:fs";
import { OG_FONT_CHARS, OG_FONT_FILE, ogCardChars } from "../lib/ai-cost/og-cards";

describe("ai-cost OG font subset", () => {
  test("covers every character the OG images render", () => {
    const covered = new Set(readFileSync(OG_FONT_CHARS, "utf8").replace(/\n$/, ""));
    const missing = [...ogCardChars()].filter((c) => !covered.has(c));
    if (missing.length) throw new Error(`OG font lacks ${JSON.stringify(missing.join(""))}. Run \`bun scripts/build-og-font.ts\` and commit the result.`);
  });

  test("the subset font file is committed", () => {
    expect(statSync(OG_FONT_FILE).size).toBeGreaterThan(0);
  });
});
