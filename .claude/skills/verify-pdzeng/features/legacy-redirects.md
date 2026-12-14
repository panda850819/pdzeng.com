# Legacy redirects

The site Worker (`workers/site/index.js` + `workers/redirects.js`) answers old URLs before the static assets: retired pages, the old `/blog` and `/notes` sections, essays that moved to Substack, and the retired `/work` case pages, whose cases now live on `/about/`. Extensionless paths get a permanent 308 to their trailing-slash form.

## Sub-features

- `redir-retired` sends `/experience` to `https://pdzeng.com/cv/` and `/bookmarks` to `https://pdzeng.com/`, both 301.
- `redir-legacy-section` sends `/blog`, `/blog/<anything>` and `/notes/<anything>` to `https://pdzeng.com/substack/` with a 301, unless the redirect map names a specific target.
- `redir-moved-essay` sends `/writing/<slug>` and `/blog/<slug>` for slugs in `lib/substack-originals.json` to the Substack URL with a 301.
- `redir-unbuilt-writing` sends a `/writing/<slug>` that the build did not emit (a `draft: true` post or a slug that never existed), with or without the trailing slash and with CJK slugs percent-encoded, to the redirect map's `/blog/<slug>` (or `/notes/<slug>`) target with a 301, or to `https://pdzeng.com/substack/` when the map has no entry. The Worker only does this after the asset layer answers 404, so built articles, `/writing/` and paths deeper than `/writing/<slug>` are untouched.
- `redir-map` sends every key in `docs/redirect-map.json` to its value with a 301.
- `redir-work-cases`: `/work` and `/work/` get a 301 to `https://pdzeng.com/about/#cases`. `/work/tonx-ops-from-zero` and `/work/yei-ops-with-ai`, with or without the trailing slash, get a 301 to `https://pdzeng.com/about/#<slug>`. Any other path under `/work/` gets a 301 to `https://pdzeng.com/about/#cases`. `/workshop`-like paths are untouched. The fragment is part of the `Location` header.
- `redir-slash` answers `/about` with a 308 to `/about/` on the same host. Workers Static Assets returns a 307, and the Worker upgrades it.
- `redir-cv-en`: `/cv/en` and `/cv/en/` get a 301 to `https://pdzeng.com/en/cv/` (the English CV moved under `/en/`).
- `redir-404` serves the site 404 page for an unknown path, with status 404: Traditional Chinese with an English line, `回首頁` (`.cta`) and `到文章找找` (`.cta.cta-ghost` → `/substack/`), no blog.pdzeng.com wording.

## How to get to it (user POV)

- Follow an old bookmark or search result, such as `/blog/…`, `/experience` or `/writing/harness-2026-04`.
- Type a path without the trailing slash.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Retired.** Run `$P http /experience` and `$P http /bookmarks`. They print `301 https://pdzeng.com/cv/` and `301 https://pdzeng.com/`.
- **Legacy section.** Run `$P http /blog`, `$P http /blog/anything` and `$P http /notes/x`. Each prints `301 https://pdzeng.com/substack/`.
- **Moved essay.** Run `$P http /writing/harness-2026-04` and `$P http /writing/harness-2026-04/`. Both print `301 https://pdzeng.substack.com/p/ai-harness`.
- **Unbuilt writing.** Run `$P http /writing/marathon`, `$P http /writing/speed-is-a-decision/` and `$P http /writing/%E5%88%9D%E6%8E%A2%E5%8D%80%E5%A1%8A%E9%8F%88` (`初探區塊鏈`, percent-encoded as a browser sends it). Each prints `301 https://pdzeng.com/substack/`. Raw UTF-8 bytes first get a 308 to the percent-encoded path from the asset layer. `$P http /writing/` prints `200`, and `$P http /writing/marathon/extra/` prints `404`.
- **Map entry.** Pick a key from `docs/redirect-map.json` and run `$P http '<key>'`. It prints `301 <value>`. Keys with CJK go in single quotes, and curl percent-encodes them.
- **Work cases.** Run `$P http /work/`, `$P http /work/tonx-ops-from-zero` and `$P http /work/yei-ops-with-ai/`. They print `301 https://pdzeng.com/about/#cases`, `301 https://pdzeng.com/about/#tonx-ops-from-zero` and `301 https://pdzeng.com/about/#yei-ops-with-ai`. For the raw header, `curl -sI <URL>/work/` shows `location: https://pdzeng.com/about/#cases`.
- **Slash.** Run `$P http /about`. It prints `308 http://127.0.0.1:<port>/about/`. curl resolves the relative `Location: /about/`, and the journey asserts the raw `/about/`.
- **404.** Run `$P http /nope/`. It prints `404` with an empty target. `$P http /cv/en/` prints `301 https://pdzeng.com/en/cv/`. In the browser, `/nope/` shows h1 `這一頁不在這裡`, a `回首頁` link with class `cta` to `/` and a `到文章找找` link to `/substack/`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/legacy-redirects.mjs`. It checks all of the above, including every key in `docs/redirect-map.json` (66 today), every `draft: true` slug under `content/writing/` at `/writing/<slug>` and `/writing/<slug>/`, `/writing/` and a path deeper than `/writing/<slug>`, checks every moved essay with and without the trailing slash, and writes 29 PASS lines plus the `404` capture.

## Gotchas

- The 404 document load logs one `Failed to load resource … 404` console line. The journey drops that expected line and reports its count. Any other console error still fails the proof.

- Never follow these redirects: they point at production `https://pdzeng.com` or Substack. Assert the `Location` only.
- The build emits no page for slugs in `lib/substack-originals.json`; the Worker's 301 is the only answer for `/writing/<slug>` and `/writing/<slug>/` (see `tests/e2e-writing.test.js`). Without the Worker those paths are a plain 404.
- `redir-unbuilt-writing` depends on `not_found_handling: "404-page"` in `wrangler.jsonc`: the Worker reacts to the asset layer's 404 status, not to a slug list.
- `www.pdzeng.com` and the old blog host's Worker (`workers/blog-redirect/`) are not served by this instance. Report them as not reachable locally.
