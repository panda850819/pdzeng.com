import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dir, "..", "out");
const read = (rel) => {
  const file = join(OUT, rel);
  if (!existsSync(file)) throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  return readFileSync(file, "utf8");
};
const mainOf = (html) => html.slice(html.indexOf('<main id="main-content"'), html.indexOf("</main>"));
const textOf = (html) => html.replace(/<span class="sr-only">[^<]*<\/span>/g, "").replace(/<!-- -->/g, "").replace(/<[^>]*>/g, "").trim();

describe("/work-with-me/ 合作方式", () => {
  for (const [rel, title, cta] of [
    ["work-with-me/index.html", "合作方式", "預約聊聊"],
    ["en/work-with-me/index.html", "Work with me", "Book a call"],
  ]) {
    const main = mainOf(read(rel));
    const faqs = [...main.matchAll(/<details name="faq"( open="")?><summary>([^<]+)<\/summary>([\s\S]*?)<\/details>/g)];

    test(`${rel}: six questions in one exclusive accordion, the first one open`, () => {
      expect(textOf(main.slice(0, main.indexOf("</h1>")))).toStartWith(title);
      expect(faqs).toHaveLength(6);
      expect(faqs.map((m) => Boolean(m[1]))).toEqual([true, false, false, false, false, false]);
    });

    test(`${rel}: every answer is plain paragraphs with no placeholder left in`, () => {
      for (const [, , q, body] of faqs) {
        const paras = [...body.matchAll(/<p>([^<]+)<\/p>/g)].map((m) => m[1]);
        expect(paras.length, q).toBeGreaterThanOrEqual(1);
        expect(paras.join("").length).toBe(textOf(body).length);
      }
      expect(main).not.toMatch(/待確認|\[TBD\]/);
    });

    test(`${rel}: closes with a Calendly link and the update date`, () => {
      expect(main).toMatch(new RegExp(`<p class="faq-cta-action"><a [^>]*href="https://calendly.com/pdzeng/meetings"[^>]*>${cta}`));
      expect(main).toMatch(/\d{4}-\d{2}-\d{2}<\/p>/);
    });
  }
});
