import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const OUT = join(import.meta.dir, "..", "out");
const SITE = "https://pdzeng.com";

function read(rel) {
  const file = join(OUT, rel);
  if (!existsSync(file)) {
    throw new Error(`${file} is missing — run \`bun run build\` before \`bun test\`.`);
  }
  return readFileSync(file, "utf8");
}

const canonicalsOf = (html) => [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
const robotsOf = (html) => [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]);

const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);

describe("sitemap URLs match their page canonical", () => {
  test("sitemap lists pages", () => {
    expect(locs.length).toBeGreaterThan(0);
  });

  test("sitemap lists nothing under the retired /work section", () => {
    expect(locs.filter((loc) => /^\/work(\/|$)/.test(new URL(loc).pathname))).toEqual([]);
  });

  test.each(locs)("%s", (loc) => {
    expect(loc.startsWith(`${SITE}/`)).toBe(true);
    expect(loc.endsWith("/")).toBe(true);
    const path = decodeURI(loc.slice(SITE.length));
    expect(canonicalsOf(read(join(path, "index.html")))).toEqual([loc]);
  });
});

describe("404 output is noindex and has no canonical", () => {
  test.each(["404.html", "404/index.html", "_not-found/index.html"])("%s", (rel) => {
    const html = read(rel);
    expect(canonicalsOf(html)).toEqual([]);
    expect(html).not.toContain('rel="canonical"');
    expect(robotsOf(html).some((c) => c.split(",").map((s) => s.trim()).includes("noindex"))).toBe(true);
  });
});

const KB = 1024;

const WRITING_HTML_GZIP_MAX = 40 * KB;
const INITIAL_JS_GZIP_MAX = 205 * KB;
const MOTION_LIBRARY = /framer-motion|motion\/react|MotionConfig|motion-dom/;
const DEFERRED_MOTION_RUNTIME = /GreenSock|ScrollTrigger|lenis-smooth/;

const htmlPages = (rel = "") =>
  readdirSync(join(OUT, rel), { withFileTypes: true }).flatMap((d) => {
    const path = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) return path === "_next" ? [] : htmlPages(path);
    return d.name.endsWith(".html") ? [path] : [];
  });

const initialScripts = (html) => [...new Set([...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map((m) => m[1]))];

describe("page weight budget (Core Web Vitals)", () => {
  test(`/writing/ HTML is at most ${WRITING_HTML_GZIP_MAX / KB}KB gzip`, () => {
    expect(gzipSync(readFileSync(join(OUT, "writing/index.html"))).length).toBeLessThanOrEqual(WRITING_HTML_GZIP_MAX);
  });

  const pages = htmlPages();

  test("every page's initial JS stays under budget, ships no second animation library and defers GSAP and Lenis", () => {
    expect(pages.length).toBeGreaterThan(0);
    const report = pages.map((page) => {
      const scripts = initialScripts(read(page));
      const bodies = scripts.map((src) => readFileSync(join(OUT, src)));
      return {
        page,
        gzip: bodies.reduce((sum, body) => sum + gzipSync(body).length, 0),
        motion: scripts.filter((_, i) => MOTION_LIBRARY.test(bodies[i].toString())),
        deferredRuntime: scripts.filter((_, i) => DEFERRED_MOTION_RUNTIME.test(bodies[i].toString())),
      };
    });
    expect(report.filter((r) => r.gzip > INITIAL_JS_GZIP_MAX)).toEqual([]);
    expect(report.filter((r) => r.motion.length > 0)).toEqual([]);
    expect(report.filter((r) => r.deferredRuntime.length > 0)).toEqual([]);
  });
});
