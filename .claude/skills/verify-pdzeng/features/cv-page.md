# CV page

The CV has two languages: `/cv/` is Traditional Chinese (the default), `/cv/en/` is English. Both render from `components/cv-view.tsx` with data from `lib/cv-data.ts` (`cv.en`, `cv.zh`). Each page shows a header with name, role line, summary and a `中文 / EN` switch at the top right (the current language is `aria-current`, the other a link), then Experience, Achievements, Education and Skills. Consecutive roles at the same company (today: TONX) render as one company entry with the full span and the roles nested under it.

## Sub-features

- `cv-header`: the h1 (`Panda Zeng` / `曾暐傑 Panda Zeng`), the role line, the summary and the `[data-cv-lang-switch]` nav.
- `cv-experience`: one entry per company, newest first. Every role is a `[data-role]` block with title and period.
- `cv-company-group`: TONX is a single entry with span `2023/07 – 2025/12` and two `h4` roles, People & Ops Lead then Operations.
- `cv-highlights`: every role except the board seat (`Board Supervisor` / `監事`) has a bullet list; the board seat has none.
- `cv-sections`: Achievements, Education and Skills each render at least one item.

## How to get to it (user POV)

- Open `/cv/` (Chinese) or `/cv/en/` directly, or use the `中文 / EN` switch at the top right.
- Old `/experience` links 301 to `/cv/` (now the Chinese CV) (covered by `legacy-redirects`).

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/cv-page.mjs`. It writes 6 PASS lines: both languages with 9 roles and 26 bullets each, the TONX group in each, and the switch both ways. Captures: `cv-zh-top`, `cv-zh-tonx`, `cv-en-top`.

## Gotchas

- Highlights come straight from `lib/cv-data.ts`; the page adds no text of its own, so a wrong number on the page is a data fix, not a page fix. Change both `en` and `zh`; `tests/cv-data.test.js` checks they stay role-for-role.
- The page root carries `lang="en"` or `lang="zh-Hant"`; the rest of the site is Traditional Chinese.
- Grouping only joins *consecutive* roles with the same `company` string.
