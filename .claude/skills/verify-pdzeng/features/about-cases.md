# About cases

`/about/` has a 案例 section (`#cases`) after the intro and 經歷, before 關鍵數據. It renders the TONX and Yei Finance case files from `content/work/*.md` in full: title, summary, company・role・period, every body subsection, and the outbound links. Each case has a stable anchor that the old `/work/<slug>` URLs redirect to. The section uses spacing and type size only, with no borders or cards.

## Sub-features

- `cases-anchors`: `#cases`, `#tonx-ops-from-zero` and `#yei-ops-with-ai` exist, and opening `/about/#<slug>` scrolls that case's title into view.
- `cases-text`: each case shows its whole case file. The text comes from velite's Work collection, so editing `content/work/<slug>.md` changes the page.
- `cases-links`: tonx.ai and kton.io under TONX, yei.finance under Yei, each opening in a new tab. The hrefs come from each case file's `links`; Yei's is `https://www.yei.finance/`, the same as `companyUrl("Yei Finance")` (`tests/company-links.test.js` fails if a case links a company's site by any other URL).
- `career-links`: the 經歷 column next to the cases links each company to `companyUrl()` from `lib/companies.ts` in a new tab (FDC and YuStar stay plain `span.about-co`), and the intro's WalkinCat link points at the same site.
- `cases-plain`: no borders on the section, cases or links, in light and dark.

## How to get to it (user POV)

- Scroll `/about/` past 經歷.
- Follow an old `/work/…` link. The Worker 301s it to the matching anchor (see `legacy-redirects.md`).

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Anchor.** Open `/about/#yei-ops-with-ai`. The heading `getByRole("heading", { level: 3, name: /先自己想清楚/ })` sits below the 76px fixed header (`scroll-margin-top: 6.5rem` on `.about-cases` and `.about-case`) and inside the viewport.
- **Text.** Read `#tonx-ops-from-zero` and `#yei-ops-with-ai` `innerText`. They contain every non-empty line of the case file body (headings without `##`), plus the frontmatter title, summary, company, role and period.
- **Links.** Inside each `#<slug>`, `getByRole("link", { name: <label> })` for every `links` entry of its case file has that `url` as href and `target="_blank"`; the labels are `tonx.ai`, `kton.io`, `yei.finance` in order, and `yei.finance` points at `companyUrl("Yei Finance")`.
- **Career links.** `section[aria-labelledby="about-career"] a.about-co` hrefs equal `companyUrl(name)`; the plain `span.about-co` names equal the `jobs` without a URL.
- **Plain.** The computed `border-*-width` of `#cases`, each `article.about-case` and its children is `0px`.
- **Theme.** Click `getByRole("button", { name: "切換亮暗主題" })` and capture the section again in light.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/about-cases.mjs`. It writes 8 PASS lines, `01-cases-dark`, `02-cases-light` and `03-cases-mobile` (`.png` and `.aria.txt`), and an empty `console-errors.txt`.

## Gotchas

- The apex `https://yei.finance` answers 403; only `https://www.yei.finance/` works, which is why the case links the `lib/companies.ts` URL.
- The redirect target is production (`https://pdzeng.com/about/#…`). Do not follow it. Open the local `/about/#<slug>` instead.
- `&` in the case file (`People & Ops`) is rendered from velite as `&#x26;`; compare against `innerText`, not raw HTML.
