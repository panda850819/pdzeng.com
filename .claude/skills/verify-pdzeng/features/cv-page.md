# CV page

The CV has two languages: `/cv/` is Traditional Chinese (the default), `/en/cv/` is English (the old `/cv/en/` 301s there). Both render from `components/cv-view.tsx` with data from `lib/cv-data.ts` (`cv.en`, `cv.zh`). Each page shows a header with name, role line and summary (language is switched with the site header's `EN` / `中` link, see site-navigation), then Experience, Achievements, Education and Skills. Consecutive roles at the same company (today: TONX) render as one company entry with the full span and the roles nested under it.

## Sub-features

- `cv-header`: the h1 (`Panda Tseng` / `曾暐傑 Panda Tseng`), the role line and the summary.
- `cv-language`: the header `EN（切換到英文版）` link goes `/cv/` → `/en/cv/` (served with `html[lang=en]`), `中 (switch to Chinese)` comes back, where 關於 is the current nav item.
- `cv-kton-wording`: the US$22.5M KTON agreement reads as owning legal and negotiation: zh summary `並負責 US$22.5M 跨國合作協議的法務與談判，把簽約從 2 個月縮到 3 週`, zh TONX bullet starts `負責 KTON 的 US$22.5M 跨國合作協議法務與談判：`, en summary `owned legal and negotiation for a US$22.5M partnership agreement`, en bullet starts `Owned legal and negotiation for KTON's US$22.5M multinational partnership agreement, handling`. Neither page shows the retired wording (the older lead/close/sign phrasings of the same agreement); the journey keeps that list split into string pieces, like `DROPPED_LINE` in `tests/e2e-home.test.js`, so the repo never holds it as one literal. `tests/cv-data.test.js` locks the data.
- `cv-experience`: one entry per company, newest first. Every role is a `[data-role]` block with title and period.
- `cv-company-group`: TONX is a single entry with span `2023/07 – 2025/12` and two `h4` roles, People & Ops Lead then Operations.
- `cv-highlights`: every role except the board seat (`Board Supervisor` / `監事`) has a bullet list; the board seat has none.
- `cv-company-links`: company names with a site in `lib/companies.ts` are `a.cv-co` links (`target="_blank"`, `rel="noreferrer"`), once per company (the TONX group heading, not each role); 發動科技 FDC, 台灣區塊鏈大學聯盟 / Taiwan Blockchain Academia and YuStar Limit stay plain text. The underline shows on hover only.
- `cv-sections`: Achievements, Education and Skills each render at least one item.

## How to get to it (user POV)

- Open `/cv/` (Chinese) or `/en/cv/` directly, use the header's `EN` / `中` switch, or follow `看履歷 →` on `/about/` or 履歷 in the footer.
- Old `/experience` links 301 to `/cv/` (now the Chinese CV) (covered by `legacy-redirects`).

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/cv-page.mjs`. It writes 10 PASS lines into `cv-page/`: both languages with 9 roles and 26 bullets each, the company links in each (checked against `companyUrl()`), the TONX group in each, the KTON wording in each (summary plus the one bullet containing `US$22.5M`), and the header language switch both ways. Captures: `cv-zh-top`, `cv-zh-tonx`, `cv-en-top`, `cv-en-tonx`. It then writes 2 PASS lines each into `cv-page-light/` and `cv-page-dark/` (Yei Finance hovered, underline shown) with `cv-{zh,en}-experience-{light,dark}` captures.

## Gotchas

- Highlights come straight from `lib/cv-data.ts`; the page adds no text of its own, so a wrong number on the page is a data fix, not a page fix. Change both `en` and `zh`; `tests/cv-data.test.js` checks they stay role-for-role.
- The page root carries `lang="en"` or `lang="zh-Hant"`; on `/en/cv/` the Worker also sets `<html lang="en">`.
- Company URLs live only in `lib/companies.ts`; add every new spelling of a company to its `names`, or typecheck fails.
- Grouping only joins *consecutive* roles with the same `company` string.
