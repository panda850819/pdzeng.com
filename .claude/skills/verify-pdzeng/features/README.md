# pdzeng.com verification map

This directory is the maintained source for verifying pdzeng.com's user-facing behavior. Read this index before you drive the site, then use the matching feature file as the recipe. Harness commands are in `../SKILL.md`. Below, `$P` stands for `.claude/skills/verify-pdzeng/scripts/pdz`, run from the repo root.

## Baseline preconditions

- `$P launch` printed `ready …` for a build of the code under test, and `$P doctor` is all `ok`.
- Content is the checked-in snapshot (`content/writing-sources.json`, `content/projects/`, `lib/cv-data.ts`, `lib/uses-data.ts`). No seeding is needed.
- Every journey opens a fresh Chrome profile, so it starts with no stored theme, no writing view and the intro marked seen.
- Never drive production (`https://pdzeng.com`) or an instance this run did not start.

## Driving conventions

- Desktop viewport is `1280×900`. Mobile is `390×844`, where the header nav hides and `開啟選單` appears below 640px.
- Locate elements by ARIA role and accessible name. The names are Traditional Chinese and literal; keep them exact.
- Use `$P http <path>` for status codes and redirects. Use journeys for anything rendered or interactive.
- Journeys live in `../journeys/<feature-id>.mjs`. Reuse one if it exists, otherwise write it and keep it.

## Proof and skip reporting

- UI proof is a `steps.log` with returned observations, a before and an after `*.png` plus `*.aria.txt`, and an empty `console-errors.txt`.
- HTTP proof is the `$P http` lines saved under `.verify/evidence/<RUN_ID>/<feature-id>/http.txt`.
- State proof re-reads the stored value: reload the page, or read `localStorage`.
- Report an entry point you could not reach with the attempted command and the unmet precondition. Never count a different entry point as verified in its place.

## Feature entry contract

Each feature file starts with an H1 and one paragraph of user-visible behavior, then exactly four H2s in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with pdz`, and `Gotchas`.

## Features

- [Theme toggle](./theme-toggle.md) covers the 亮暗 button, persistence across reload and navigation, and the system default. Journey: `journeys/theme-toggle.mjs` (proven).
- [Site navigation](./site-navigation.md) covers the desktop header nav, the current-page marker, and the mobile menu sheet with keyboard and Esc handling.
- [Writing feed](./writing-feed.md) covers `/writing/` 隨口說: list and grid views, the persisted view choice, and load-more.
- [Uses cabinet](./uses-cabinet.md) covers `/uses/` drawers: open and close one, open all, and arrow-key focus.
- [Legacy redirects](./legacy-redirects.md) covers Worker 301s for retired pages, the old blog and notes, and moved essays, plus the trailing-slash 308.
