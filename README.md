# pdzeng.com

This repo builds [pdzeng.com](https://pdzeng.com), Panda Zeng's personal site: home, about, projects, writing, CV, and uses. The pages are in Traditional Chinese, with English versions under `/en/`. Essays and short posts are in Chinese only.

The site is a static export from Next.js 16 (App Router), served by Cloudflare Workers Static Assets. It uses Tailwind 4, GSAP, Lenis, and Velite. Bun is the package manager and script runner, locally and in CI. Do not add npm or pnpm lockfiles.

## Development

Run `bun run build` first on a fresh checkout. The dev server and the typecheck import `#content`, which Velite generates during the build. The e2e tests read the static export in `out/`.

```bash
bun install
bun run build      # velite, then next build into out/
bun run dev        # local dev server
bun run preview    # build, then serve out/ with wrangler dev
bun run typecheck
bun test
```

## Writing content

| Page | Content | Source |
|---|---|---|
| `/writing/` (隨口說) | Short posts | Telegram channel `@pdzeng_talk` |
| `/substack/` (文章) | Essay list | Substack feed |
| `/writing/<slug>/` | Full text of one essay | Substack feed |

X posts are not synced. The site only links to the `x.com/pdzeng` profile.

### Sync the sources

`bun run sync:writing` refreshes two files from public pages, so it needs no login:

- `content/writing-sources.json` holds the post and essay summaries.
- `content/writing-fulltext.json` holds the full HTML of each essay, keyed by post id. On the site, only the essay pages (`lib/essays.ts`) and `/rss.xml` use it.

Essays that the feed no longer returns keep their stored text. The sync fails if a source fails, if a source returns no entries for a non-empty archive, or if an essay has no full text. The build also fails if an essay has no full text.

The production host runs `bun run publish:writing` every 30 minutes from its `main` checkout. The schedule lives outside this repo. The script pushes only those two files, and only when one changed. GitHub Actions then builds and deploys, because a build on the host can exhaust its shared memory.

### Essay slugs and links

`essaySlug()` in `lib/writing.ts` picks the slug in this order:

1. The old pdzeng.com slug, if the essay is in `lib/substack-originals.json`.
2. The readable slug, if the essay is in `lib/essay-slugs.json`. `/writing/<Substack slug>` redirects to it with a 301.
3. The Substack slug.

Never rename a slug, because that breaks the 301 map. The canonical URL, the JSON-LD, the sitemap, `llms.txt`, and `/rss.xml` all point at the page on this site. JSON-LD names the Substack original in `sameAs`.

An essay page has a table of contents when the essay has `h2` or `h3` headings. `lib/essay-toc.ts` makes each heading id from its text, so you can share `#<id>` links. The page drops Substack's subscribe widgets and turns its script-only embeds into links.

### Link cards on short posts

A card uses the link preview from Telegram. If Telegram did not preview a link in the text, `lib/link-preview.ts` makes a card named after the link's host, without an outside fetch. It does the same when the only Telegram preview is the post's own image. The post text links to Telegram, and the card links to its own target.

### Legacy posts

`content/writing/*.md` holds the old blog posts (schema in `velite.config.ts`). None has its own page or index entry: each one is a draft or is listed in `lib/substack-originals.json`. `tests/e2e-writing.test.js` fails if one becomes publishable. Old URLs redirect to the essay page, to the target in `docs/redirect-map.json`, or to `/substack/`. Both Workers read these rules from `workers/redirects.js`.

## Other content

- **Projects.** Edit `content/projects/*.md`. Entries with `featured: true` become the Featured cards on `/projects/`. The rest join the list below the cards.
- **Open source repos.** `.github/workflows/sync-github.yml` refreshes `content/github-repos.json` daily at 01:00 Taipei time and commits any change. That commit does not start a deploy, so the change goes live with the next one. The list skips forks, archived repos, and repos that already have a file in `content/projects/`. To refresh by hand, run `bun scripts/sync-github.ts` or start the workflow from the **Actions** tab.
- **CV.** Edit `lib/cv-data.ts`. The older [personal-cv](https://github.com/panda850819/personal-cv) repo is historical. Verify its facts again before you copy anything from it.
- **Company sites.** Edit the URLs in `lib/companies.ts` only.
- **AI cost OG images.** They use the committed Noto Sans TC subset in `lib/ai-cost/og-font/`, so the build makes no font fetch. After you change a question or the OG text, run `bun scripts/build-og-font.ts` and commit the result. `tests/ai-cost-og-font.test.js` fails when a character is missing.
- **AI cost prices.** `bun scripts/check-prices.ts` compares every row of `content/ai-cost/prices.json` with the official sources and changes nothing. It exits 0 when all rows match. Otherwise it exits 1 and prints `FAIL <id> expected <value> actual <value>` for each difference, missing row, or bad source response. Vendor models that the file does not list print as `INFO` lines. Add `--json` for machine output, or `--prices <file>` to check another copy. Run it on the Mac mini, never in GitHub Actions. ChatGPT and Claude set prices by the visitor's IP, so the check needs a Taiwan IP. It reads claude.com in headless Chrome through the verify-pdzeng Playwright install (`.claude/skills/verify-pdzeng/scripts/pdz playwright`).

## Deploy

A merge to `main` deploys to production through `.github/workflows/deploy.yml`. Changes that only touch `README.md`, `LICENSE`, `docs/**/*.md`, or `docs/pr-media/` skip the deploy. On a PR, `.github/workflows/ci.yml` runs the typecheck, the build, the comment check, and the tests that the change affects.

The job deploys the site Worker (`pdzeng-com`) and then the `blog-redirect` Worker. `blog-redirect` handles `blog.pdzeng.com/*`, `/blog/*`, `/notes/*`, `/experience`, and `/bookmarks`. If its deploy fails, the site stays on the new version and the redirects stay on the previous one.

- **Set up the token once.** Create a Cloudflare API token from the "Edit Cloudflare Workers" template, with Workers Routes edit on the `pdzeng.com` zone. Save it as the Actions secret `CLOUDFLARE_API_TOKEN`.
- **Deploy by hand.** Run `wrangler login` once per machine. Then run `bun run deploy` for the site, or `bunx wrangler deploy -c workers/blog-redirect/wrangler.jsonc` for the redirects.
- **Roll back.** Run `bunx wrangler rollback --name <worker>`, or use **Deployments** for that Worker in the Cloudflare dashboard. You can also revert the PR on `main`.

`www.pdzeng.com` redirects to `pdzeng.com` with a 301.

## Theme

The theme follows the system preference until the visitor uses the toggle. The toggle sets `data-theme` on `<html>` and saves the choice in `localStorage`. An inline script in `app/layout.tsx` applies the saved choice before the first paint. The color tokens are CSS variables in `app/globals.css`.
