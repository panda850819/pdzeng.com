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
bun test
```

On a fresh checkout, run `bun run build` before `bun run typecheck` and `bun test`. Typecheck imports Velite's generated `#content` output, and the e2e tests read the static export in `out/`, so both fail until a build has run.

Bun is the package manager and script runner everywhere — local and CI. Do not mix in npm/pnpm lockfiles.

## Writing content

`/writing/` is 隨口說: short posts only, all from the Telegram channel
`@pdzeng_talk`. X posts are not synced or shown; the site only links the
`x.com/pdzeng` profile. Substack essays are listed on `/substack/` (文章), and
each one is read on the site at `/writing/<slug>/`: the essay's full text with
the site header and footer, a 目錄 of its `h2`/`h3` headings when it has any
(a sticky rail beside the text on wide screens, a fold under the title on narrow
ones; ids come from the heading text in `lib/essay-toc.ts`, so `#<id>` links
can be shared), a 首發於 Substack link to the original, a subscribe
box (Substack email, Substack RSS, this site's RSS) and 上一篇／下一篇. An essay
in `lib/substack-originals.json` keeps its old pdzeng.com slug, one in
`lib/essay-slugs.json` uses the readable slug named there (its Substack code at
`/writing/<code>` 301s to it), and the rest use their Substack slug
(`essaySlug()` in `lib/writing.ts`). The page's canonical,
its BlogPosting JSON-LD, the sitemap, `llms.txt` and `/rss.xml` all point at the
page here; JSON-LD names the Substack original in `sameAs`. Legacy Markdown posts
have no on-site page and do not appear in either index.
Grid and list views render previews from Telegram link metadata or message
media, and keep authored notes separate from linked content. A post whose text
has a link that Telegram did not preview gets a source card named by the link's
host (`lib/link-preview.ts`; no outside fetch). So does a post whose only
Telegram preview is its own attached image; the image stays with the post. The
post text links to Telegram and a card that leads elsewhere is its own link to
that page.

Refresh the versioned source snapshot with `bun run sync:writing`. Substack
essays' full HTML (`content:encoded`) goes to `content/writing-fulltext.json`,
keyed by post id; `lib/essays.ts` (the essay pages, which drop Substack's own
subscribe widgets and turn its script-only embeds into links) and
`app/rss.xml/route.ts` read it, so other page data stays summary-only. Every
essay must have full text: an essay without it fails the sync and the build.
Essays the feed no longer returns keep their stored full text. Both
sources are public pages, so the sync needs no login. A Substack or Telegram
failure, or a fetch that returns no entries for a non-empty archive, fails the run.

Production scheduling is managed outside this repository: the host runs `bun run publish:writing` every 30 minutes from the canonical `main` checkout and pushes only `content/writing-sources.json` and `content/writing-fulltext.json` when either changed (steps in `scripts/publish-writing.ts`). GitHub Actions builds and deploys after the push; the host does not build the site because that can exhaust its shared memory.

Legacy posts live in `content/writing/*.md` (schema in `velite.config.ts`). Every one is either `draft: true` or listed in `lib/substack-originals.json`, so none is rendered: an essay in `lib/substack-originals.json` gets its `/writing/<slug>/` page from the Substack full text, the site Worker 301s its old `/blog/<slug>` there, and other old slugs go to the redirect map or `/substack/` (`tests/e2e-writing.test.js` fails if a legacy post becomes publishable). Never rename a slug (breaks the 301 map).

Projects live in `content/projects/*.md` (frontmatter only: title, description, url, featured, techs) — these are the curated "Featured" cards.

The "Open source activity" list on /projects is auto-synced: `.github/workflows/sync-github.yml` runs daily (01:00 Taipei), regenerates `content/github-repos.json` via `scripts/sync-github.ts`, and commits only when something changed — the commit triggers a redeploy. Repos already covered by a Featured card (matched by URL), forks, and archived repos are excluded. Manual refresh: `bun scripts/sync-github.ts` or trigger the workflow from the Actions tab.

CV data is maintained in `lib/cv-data.ts`. Company sites (CV, home, /about/) live only in `lib/companies.ts`. The older [personal-cv](https://github.com/panda850819/personal-cv) repo is historical and should not be synced into this site without re-verifying its facts.

`docs/redirect-map.json` maps old Astro blog URLs to new ones and is consumed by the domain-cutover worker.

## Deploy

- **CI (normal path)**: merge PR to `main` → `.github/workflows/deploy.yml` builds with Bun and deploys via wrangler.
  Requires the Actions secret `CLOUDFLARE_API_TOKEN` (one-time: repo Settings → Secrets → Actions; create it in Cloudflare → My Profile → API Tokens → "Edit Cloudflare Workers" template). `account_id` is in `wrangler.jsonc`.
  The same job then deploys the `blog-redirect` Worker (`workers/blog-redirect/wrangler.jsonc`), which owns the zone routes `blog.pdzeng.com/*`, `pdzeng.com/blog/*`, `pdzeng.com/notes/*`, `/experience` and `/bookmarks` and shares `workers/redirects.js` with the site Worker. It runs only after the site deploy succeeds; if it fails, the site stays on the new version and the redirects stay on the previous one. The token needs Workers Routes edit on the `pdzeng.com` zone for this step.
- **Manual**: `bun run deploy` (needs `wrangler login` once per machine). The redirect Worker deploys separately: `bunx wrangler deploy -c workers/blog-redirect/wrangler.jsonc`.
- **Rollback**: Cloudflare dashboard → Workers → `pdzeng-com` or `blog-redirect` → Deployments, or `bunx wrangler rollback --name <worker>`; or revert the PR on `main` and let the deploy job run again.
- PRs run `.github/workflows/ci.yml` (typecheck + build) as a merge gate.

Production: https://pdzeng.com (apex). `www.pdzeng.com` 301-redirects to the apex.

## SEO / GEO

Already in place: `sitemap.xml`, `robots.txt` (explicit allows for 14 AI crawlers), `llms.txt`, JSON-LD (WebSite/Person + BlogPosting per article), per-page canonicals, OG image, RSS.

Not added yet: the Cloudflare Web Analytics beacon in `app/layout.tsx` (needs the site token from the dashboard).

## Architecture notes

- Theme: dark is default; light mode via `data-theme` on `<html>`, tokens are CSS variables in `app/globals.css`, persisted in `localStorage`. No FOUC (inline script in layout).
- Content schema keeps `locale` as a first-class field — future per-post i18n slots in without re-architecture (that's the deferred next-intl plan).
- Glass (`backdrop-filter`) is progressive: `@supports` fallback renders a near-solid bar. `browserslist` in `package.json` keeps LightningCSS from stripping the standard property — don't remove it.
