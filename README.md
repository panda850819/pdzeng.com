# pdzeng.com

Personal site — home / about / projects / writing / cv / uses. Glass-liquid showcase shell, readable article pages, bilingual frame (English UI, Traditional Chinese content).

**Stack**: Next 16 (App Router, `output: 'export'`) · Tailwind 4 · GSAP · Lenis · Velite · Bun · Cloudflare Workers Static Assets.

## Development

```bash
bun install
bun run dev        # local dev server
bun run build      # velite + next build → out/
bun run preview    # build + wrangler dev (serves out/ locally)
bun run deploy     # build + wrangler deploy (manual deploy)
bun run typecheck
```

Bun is the package manager and script runner everywhere — local and CI. Do not mix in npm/pnpm lockfiles.

## Writing content

`/writing/` is 隨口說: short posts only. Notes come from `@pdzeng_talk`, and
top-level public X posts authored by `@pdzeng` are archived without replies
or retweets. Substack essays are listed on `/substack/` (文章) instead. Legacy
Markdown posts have no on-site page and do not appear in either index.
Grid and list views render source-native previews from Telegram link metadata
or message media, and X media or quoted-post context.
Telegram keeps authored notes separate from linked content; X keeps media,
quotes, and metrics secondary to the post text.

Refresh the versioned source snapshot with `bun run sync:writing`. Substack
essays' full HTML (`content:encoded`) goes to `content/writing-fulltext.json`,
keyed by post id; only `app/rss.xml/route.ts` reads it, so page data stays
summary-only. Essays the feed no longer returns keep their stored full text. X refreshes
through Panda's local read-only `xbird` session. GitHub Actions does not run this
sync because it has no X login state.

When X fails (xbird exits non-zero, returns `ok:false` or malformed JSON, or
yields no posts after filtering), the sync keeps the previously synced X posts,
prints one `WARN: X sync failed (<reason>); keeping <N> previously synced X posts (newest <ISO|none>)`
line, reports X as `(preserved)`, and still refreshes Substack and Telegram and
exits 0. A Substack or Telegram failure still fails the run. Pass `--require-x`
(`bun scripts/sync-writing.ts --require-x`) to make any X failure fatal instead.

Production scheduling is managed outside this repository: the host runs `bun run publish:writing` every 30 minutes from the canonical `main` checkout and pushes only `content/writing-sources.json` and `content/writing-fulltext.json` when either changed (steps in `scripts/publish-writing.ts`). GitHub Actions builds and deploys after the push; the host does not build the site because that can exhaust its shared memory.

Legacy posts live in `content/writing/*.md` (schema in `velite.config.ts`). Every one is either `draft: true` or listed in `lib/substack-originals.json`, so the site builds no `/writing/<slug>/` page: the site Worker 301s Substack originals and sends other old slugs to the redirect map or `/substack/` (`tests/e2e-writing.test.js` fails if a legacy post becomes publishable, since it would need an article route again). Never rename a slug (breaks the 301 map).

Projects live in `content/projects/*.md` (frontmatter only: title, description, url, featured, techs) — these are the curated "Featured" cards.

The "Open source activity" list on /projects is auto-synced: `.github/workflows/sync-github.yml` runs daily (01:00 Taipei), regenerates `content/github-repos.json` via `scripts/sync-github.ts`, and commits only when something changed — the commit triggers a redeploy. Repos already covered by a Featured card (matched by URL), forks, and archived repos are excluded. Manual refresh: `bun scripts/sync-github.ts` or trigger the workflow from the Actions tab.

CV data is maintained in `lib/cv-data.ts`. Company sites (CV, home, /about/) live only in `lib/companies.ts`. The older [personal-cv](https://github.com/panda850819/personal-cv) repo is historical and should not be synced into this site without re-verifying its facts.

`docs/redirect-map.json` maps old Astro blog URLs to new ones and is consumed by the domain-cutover worker.

## Deploy

- **CI (normal path)**: merge PR to `main` → `.github/workflows/deploy.yml` builds with Bun and deploys via wrangler.
  Requires the Actions secret `CLOUDFLARE_API_TOKEN` (one-time: repo Settings → Secrets → Actions; create it in Cloudflare → My Profile → API Tokens → "Edit Cloudflare Workers" template). `account_id` is in `wrangler.jsonc`.
- **Manual**: `bun run deploy` (needs `wrangler login` once per machine).
- PRs run `.github/workflows/ci.yml` (typecheck + build) as a merge gate.

Production: https://pdzeng.com (apex). `www.pdzeng.com` 301-redirects to the apex.

## SEO / GEO

Already in place: `sitemap.xml`, `robots.txt` (explicit allows for 14 AI crawlers), `llms.txt`, JSON-LD (WebSite/Person + BlogPosting per article), per-page canonicals, OG image, RSS.

Not added yet: the Cloudflare Web Analytics beacon in `app/layout.tsx` (needs the site token from the dashboard).

## Architecture notes

- Theme: dark is default; light mode via `data-theme` on `<html>`, tokens are CSS variables in `app/globals.css`, persisted in `localStorage`. No FOUC (inline script in layout).
- Content schema keeps `locale` as a first-class field — future per-post i18n slots in without re-architecture (that's the deferred next-intl plan).
- Glass (`backdrop-filter`) is progressive: `@supports` fallback renders a near-solid bar. `browserslist` in `package.json` keeps LightningCSS from stripping the standard property — don't remove it.
