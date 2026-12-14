# CV page

`/cv/` is the English CV: a header with name, role line and summary, then Experience, Achievements, Education and Skills. Each role shows its title, company, period and location, and every role except the board seat lists its highlights as bullets.

## Sub-features

- `cv-header`: the h1 `Panda Zeng`, the role line and the summary paragraph.
- `cv-experience`: one entry per role, newest first, each with title, company and period.
- `cv-highlights`: every role except `Board Supervisor` has a bullet list of highlights; the board seat has none.
- `cv-sections`: the Achievements, Education and Skills sections each render at least one item.

## How to get to it (user POV)

- Open `/cv/` directly.
- Old `/experience` links 301 to `/cv/` (covered by `legacy-redirects`).

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Reach it.** Open `/cv/`. The h1 `Panda Zeng` is visible.
- **Experience.** `section[aria-labelledby="cv-experience"] > ol > li` count matches `experience` in `lib/cv-data.ts`. Today that is 9 roles.
- **Highlights.** Every role `li` except the `Board Supervisor` one contains a `ul` with at least one `li`. Today that is 8 roles and 26 bullets.
- **Other sections.** Achievements, Education and Skills each have at least one item.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/cv-page.mjs`. It writes 4 PASS lines and the `cv-top` and `cv-bottom` captures.

## Gotchas

- Highlights come straight from `lib/cv-data.ts`; the page adds no text of its own, so a wrong number on the page is a data fix, not a page fix.
- Keep the page `lang="en"`: the rest of the site is Traditional Chinese.
