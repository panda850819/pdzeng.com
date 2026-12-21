import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open, expect, URL } from "../scripts/lib.mjs";

const REPO = join(import.meta.dir, "../../../..");
const sources = JSON.parse(readFileSync(join(REPO, "content/writing-sources.json"), "utf8"));
const fulltext = JSON.parse(readFileSync(join(REPO, "content/writing-fulltext.json"), "utf8"));
const originals = JSON.parse(readFileSync(join(REPO, "lib/substack-originals.json"), "utf8"));
const readable = JSON.parse(readFileSync(join(REPO, "lib/essay-slugs.json"), "utf8"));
const namedSlug = new Map([...Object.entries(originals), ...Object.entries(readable)].map(([slug, url]) => [url, slug]));
const pageOf = (post) => `https://pdzeng.com/writing/${namedSlug.get(post.url) ?? post.url.split("/p/")[1]}/`;
const { page, step, done } = await open("rss-feed");

const parseInBrowser = (text) =>
  page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const ns = "http://purl.org/rss/1.0/modules/content/";
    const first = (item, tag) => item.getElementsByTagName(tag)[0]?.textContent ?? "";
    return {
      error: doc.querySelector("parsererror")?.textContent ?? "",
      items: [...doc.getElementsByTagName("item")].map((item) => ({
        link: first(item, "link"),
        guid: first(item, "guid"),
        description: first(item, "description"),
        content: item.getElementsByTagNameNS(ns, "encoded")[0]?.textContent ?? null,
      })),
    };
  }, text);

try {
  let xml = "";
  await step("GET /rss.xml from the Worker", async () => {
    const res = await fetch(`${URL}/rss.xml`, { redirect: "manual" });
    xml = await res.text();
    expect(res.status === 200, `status ${res.status}`);
    return { status: res.status, type: res.headers.get("content-type"), bytes: Buffer.byteLength(xml) };
  });

  await page.goto("/");
  let items = [];
  await step("browser DOMParser reads it as XML", async () => {
    const parsed = await parseInBrowser(xml);
    expect(!parsed.error, `parsererror: ${parsed.error.slice(0, 200)}`);
    items = parsed.items;
    return { parseError: "none", items: items.length };
  });

  await step("every Substack essay: link and guid are its page on this site, summary in description, stored Substack full text in content:encoded", async () => {
    expect(items.length === sources.substack.length, `items ${items.length} vs ${sources.substack.length}`);
    const lengths = sources.substack.map((post) => {
      const item = items.find((candidate) => candidate.link === pageOf(post));
      expect(item, `missing ${pageOf(post)}`);
      expect(item.guid === pageOf(post), `guid ${item.guid} for ${pageOf(post)}`);
      expect(item.content && item.content === fulltext[post.id], `content mismatch ${post.url}`);
      expect(item.description === post.description, `description mismatch ${post.url}`);
      return item.content.length;
    });
    return { withContent: lengths.length, minChars: Math.min(...lengths), maxChars: Math.max(...lengths), firstLink: items[0].link };
  });
} finally {
  await done();
}
