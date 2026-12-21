# Essay page

Each Substack essay (熊貓隨口說) has its own page on the site at `/writing/<slug>/`, built from the full text in `content/writing-fulltext.json`, so a reader stays on pdzeng.com. The page has the site header and footer, the title, the Taipei date, a 目錄 outline when the essay has headings (see `essay-toc.md`), the essay body with its images from the Substack CDN, a line `首發於 Substack → 在 Substack 讀原文`, a 訂閱新文章 box with three options, and 上一篇／下一篇. `/substack/`, `/en/substack/` and the home page's 寫作 section link here in the same tab. There is no English essay page; the English lists link the same Chinese page.

## Sub-features

- `essay-slug`: an essay listed in `lib/substack-originals.json` keeps its old pdzeng.com slug (`harness-2026-04`, `busy-but-nothing-done-2026-feb-mar`, `2026-01-monthly`, `2025-year-in-review`); an essay listed in `lib/essay-slugs.json` uses the readable slug given there instead of its Substack code (`management-notes-01-one-on-ones` ← `1-1-on-1`, `same-afternoon` ← `ba5`, `almost-thirty` ← `29999`, `pangpang-forever` ← `0af`, `agile-is-not-agile` ← `6cd`, `busy-is-not-productive` ← `478`); any other essay uses its Substack slug (`/p/<slug>`). `lib/writing.ts` `essaySlug()` is the one place that decides.
- `essay-body`: the Substack HTML, with Substack-only parts removed (the subscribe widget and its form, `Subscribe now` buttons, the image expand/restack toolbar), tweet, post and mention embeds turned into plain links, links to another essay pointed at its page here, images lazy-loaded, and headings renumbered under the page's `h1` (`lib/essays.ts` `prepareEssayHtml()`); each `h2` and `h3` then gets an id from its text for the 目錄 outline (`lib/essay-toc.ts`, feature `essay-toc.md`).
- `essay-origin`: `首發於 Substack →` and the link `在 Substack 讀原文` to the essay's Substack URL.
- `essay-subscribe`: the region `訂閱新文章` with three links in order: `Email 訂閱` → `https://pdzeng.substack.com/subscribe`, `Substack RSS` → `https://pdzeng.substack.com/feed`, `部落格 RSS` → `https://pdzeng.com/rss.xml`.
- `essay-pager`: the navigation `上一篇／下一篇`. 上一篇 (`rel="prev"`) is the next older essay, 下一篇 (`rel="next"`) the next newer one; the newest essay has only 上一篇 and the oldest only 下一篇.
- `essay-head`: canonical `https://pdzeng.com/writing/<slug>/`, one `BlogPosting` JSON-LD whose `url` is that page and whose `sameAs` and `isBasedOn` are the Substack URL, and the site-wide `<link rel="alternate" type="application/rss+xml" href="https://pdzeng.com/rss.xml">` (every page carries it).
- `essay-fulltext-required`: an essay without full text fails `bun run sync:writing` and `bun run build`; there is no summary-only page.

## How to get to it (user POV)

- Header 寫作 → 文章 (`/substack/`) → click an essay.
- Home page → 寫作 section → one of the three newest essays.
- An old link `/blog/<old-slug>` or a feed reader item from `/rss.xml`.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- `content/writing-fulltext.json` has an entry for every essay in `content/writing-sources.json` (10 today).

- **Every essay.** `page.goto("/writing/<slug>/")` returns 200; the `h1` is the title; the `.essay-body` text, whitespace removed, is at least as long as the stored full text with the removed Substack parts dropped (embeds add a few characters of link text); every `img` in the body loads (`naturalWidth > 0`).
- **Links.** In `.essay-foot`, `getByRole("link", { name: /在 Substack 讀原文/ })` points at the Substack URL, and `getByRole("region", { name: "訂閱新文章" }).getByRole("link")` gives the three URLs above, in order.
- **Pager.** `getByRole("navigation", { name: "上一篇／下一篇" })`: `a[rel="prev"]` and `a[rel="next"]` match the essay order newest first. Click 上一篇 on the newest essay and land on the second.
- **Layout.** At 390×844, 1165 and 1440 wide, light and dark: `scrollWidth - clientWidth` is 0 and nothing in `.essay-body` extends past it, except code inside a `pre`, which scrolls in its box.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/essay-page.mjs`. It writes 14 PASS lines to `essay-page/steps.log` (one per essay with the character counts and image count, then the captures, the pager click, the `/substack/` click and the header's current page) and one PASS line in each of `essay-page-<width>-<scheme>/steps.log`, with top and footer screenshots for each.

## Gotchas

- Images are `loading="lazy"`: scroll each into view (the journey's `loadAllImages`) before asserting or capturing them.
- `/writing/<slug>/` sits next to `/writing/` (隨口說, Telegram) and `/writing/items/<n>.json` (its load-more pages). `lib/essays.ts` refuses an essay slug `items`.
- The page HTML carries the essay's full text by design. `tests/rss.test.js` keeps `content/writing-fulltext.json` imported only by `lib/essays.ts` and the RSS route, and `lib/essays.ts` only by the essay route and its server component, so no client bundle carries it.
- Images come from `substackcdn.com`; a run without network shows them broken.
