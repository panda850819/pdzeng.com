# pdzeng.com verification map

This directory is the maintained source for verifying pdzeng.com's user-facing behavior. Read this index before you drive the site, then use the matching feature file as the recipe. Harness commands are in `../SKILL.md`. Below, `$P` stands for `.claude/skills/verify-pdzeng/scripts/pdz`, run from the repo root.

## Baseline preconditions

- `$P launch` printed `ready …` for a build of the code under test, and `$P doctor` is all `ok`.
- Content is the checked-in snapshot (`content/writing-sources.json`, `content/writing-fulltext.json`, `content/projects/`, `content/ai-cost/prices.json`, `lib/cv-data.ts`, `lib/uses-data.ts`). No seeding is needed.
- Every journey opens a fresh Chrome profile: no stored theme, no writing view, and the intro marked seen.
- Never drive production (`https://pdzeng.com`) or an instance this run did not start.

## Driving conventions

- Desktop viewport is `1280×900`. Mobile is `390×844`, where the header nav hides and `開啟選單` appears below 640px.
- Locate elements by ARIA role and accessible name. The names are Traditional Chinese and literal; keep them exact.
- Status codes and redirects use `fetch(..., { redirect: "manual" })` inside a journey, or `$P http <path>` for a quick look. Use the browser for anything rendered or interactive.
- Each feature has a journey at `../journeys/<feature-id>.mjs`. Run it, and when the feature changes, update the journey and this map in the same PR.

## Proof and skip reporting

- UI proof: a `steps.log` with returned observations, `*.png` plus `*.aria.txt` captures before and after the action, and an empty `console-errors.txt`.
- HTTP proof: `steps.log` lines that carry the status and `Location`.
- State proof re-reads the stored value: reload the page, or read `localStorage`.
- If an entry point can't be reached, report the attempted command and the unmet precondition. Never count a different entry point as verified in its place.

## Feature entry contract

Each feature file starts with an H1 and one paragraph of user-visible behavior, then exactly four H2s in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with pdz`, and `Gotchas`.

## Features

- [Home page](./home-page.md) covers the home page's 現況 band, mobile compaction and job dates, its text contrast in light and dark, the dark-mode ring on hero logo marks, and the GA4 and Cloudflare Web Analytics scripts (production build only). Journey: `home-page.mjs`.
- [Theme toggle](./theme-toggle.md) covers the 亮暗 button, persistence across reload and navigation, and the system default. Journey: `theme-toggle.mjs`.
- [Site navigation](./site-navigation.md) covers the desktop header nav (寫作, 關於, 合作方式, Side Projects, 新聞↗) and current-page marker, the 寫作 tabs, the writing pages' titles and subscribe links, the footer list and CTA, the `/en/` language switch, plus the mobile menu sheet's focus trap and Esc. Journey: `site-navigation.mjs`.
- [Writing feed](./writing-feed.md) covers `/writing/` 隨口說: list and grid views, the persisted view, load-more, and the source cards (including image posts whose text has a link). Journey: `writing-feed.mjs`.
- [Essay page](./essay-page.md) covers `/writing/<slug>/`, each Substack essay read on this site: full text and images, the 首發於 Substack line, the 訂閱新文章 box (Email, Substack RSS, 部落格 RSS), 上一篇／下一篇, canonical and BlogPosting JSON-LD, and no overflow at 390, 1165 and 1440 in light and dark. Journey: `essay-page.mjs`.
- [Essay outline](./essay-toc.md) covers the essay page's 目錄: heading ids built from the text, the sticky rail beside the body from 1100px, the fold under the title below that, smooth jumps that land under the header and set `#<id>`, the marked current section, `#<id>` deep links, reduced motion, and no outline on an essay without headings. Journey: `essay-toc.mjs`.
- [RSS feed](./rss-feed.md) covers `/rss.xml`: well-formed XML, each item's link and guid on this site, the summary in `description`, and each Substack essay's full text in `content:encoded`. Journey: `rss-feed.mjs`.
- [Work with me](./work-with-me.md) covers `/work-with-me/` 合作方式 and `/en/work-with-me/`: six FAQ questions in one exclusive accordion, one or two paragraphs per answer, and the closing Calendly link. Journey: `work-with-me.mjs`.
- [AI cost calculator](./ai-cost.md) covers `/tools/ai-cost/` and its five question pages: the live calculator (unit, monthly count, model), each plan's break-even and verdict, the price tables with sources and update date, layout at 1280 and 390 in light and dark, and each page's canonical, `og:image` and JSON-LD. Journey: `ai-cost.mjs`.
- [Uses page](./uses-page.md) covers `/uses/` 工具: sectioned tool tiles, vendor links, and icons. Journey: `uses-page.mjs`.
- [Footer layout](./footer-layout.md) covers the footer card's two link lists (頁面, 找我): same top line, 44px targets with gaps, inset from the card edge, the 新聞 ↗ label centred, no overflow across 1440–320px in zh and en, light and dark; and the menu sheet's 找我 list alignment and scrolling on short screens. Journey: `footer-layout.mjs`.
- [Identity links](./identity-links.md) covers the personal profiles (X, LinkedIn, Telegram, Instagram, Threads) in the header menu, footer and /about/ contact with `rel="me"`, the Person `sameAs` and the llms.txt Profiles and Now lines, the contact email (footer, /about/, llms.txt) and the footer GitHub link, and the WalkinCat brand Instagram beside its /projects card. Journey: `identity-links.mjs`.
- [About cases](./about-cases.md) covers the 案例 section on `/about/`: the TONX and Yei case anchors, their full text and outbound links, in light and dark. Journey: `about-cases.mjs`.
- [CV page](./cv-page.md) covers `/cv/` (Chinese, default) and `/en/cv/`: the header and the site language switch, each role with its highlights (TONX grouped as one company), and the Achievements, Education and Skills sections. Journey: `cv-page.mjs`.
- [Motion](./motion.md) covers Lenis smooth scrolling, the footer signature reveal, the home page's terminal intro, reduced motion, and that GSAP/Lenis load after hydration rather than in the initial JS. Journey: `motion.mjs`.
- [Legacy redirects](./legacy-redirects.md) covers the Worker's 301s for retired pages, the old blog, and old essay URLs to their pages on this site, the 301s from the old `/work` case pages to `/about/` anchors, the `/cv/en/` → `/en/cv/` 301, the 308 trailing slash, and the 404 page. Journey: `legacy-redirects.mjs`.
