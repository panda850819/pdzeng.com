# Essay outline (目錄)

An essay page whose body has `h2` or `h3` headings carries an outline of them, so a reader can jump to a section. On a wide screen (1100px and up) it is a sticky rail to the right of the body: `h2` entries with their `h3` entries indented below, no `h4`. Clicking an entry scrolls smoothly (Lenis, or an instant jump under `prefers-reduced-motion: reduce`) until the heading sits just under the fixed header, puts `#<id>` in the address bar, and moves focus to the heading. While the reader scrolls, the entry for the heading last passed is marked. A rail taller than the window scrolls inside itself and keeps the marked entry in view. Below 1100px the outline is a closed `目錄` fold between the essay's title block and its body; picking an entry closes the fold and jumps the same way. An essay without headings (`same-afternoon` today) has neither, and its page keeps the single column. Opening `/writing/<slug>/#<id>` lands on that heading.

## Sub-features

- `essay-heading-ids`: at build, `lib/essay-toc.ts` `withHeadingIds()` gives each `h2` and `h3` of the essay body (after the headings are renumbered under the page's `h1`) an id made from its text: NFKC, Latin lowercased, punctuation dropped, spaces to `-`, Hanzi kept (`那麼什麼是 1 on 1？` → `那麼什麼是-1-on-1`). A repeat gets `-2`, `-3`; a heading with no letters or digits gets `section`; an id the page already uses (`ESSAY_PAGE_IDS`, or one in the body) is never reused. The heading's text is unchanged. The same full text gives the same ids.
- `essay-toc-rail`: `nav` named `目錄` (`.essay-toc-rail`), grid column 2 beside the body, `position: sticky` at `6.5rem`, `max-height: calc(100dvh - 8.5rem)` with its own scroll (`data-lenis-prevent`). The marked entry has `aria-current="location"`.
- `essay-toc-fold`: `details.essay-toc-fold` with `summary` `目錄` and a `nav` named `目錄` inside; it replaces the rail below 1100px. Only one of the two is ever displayed, so the page exposes one `目錄` navigation.
- `essay-toc-jump`: `.essay-body :is(h2, h3)` have `scroll-margin-top: 6.5rem`; a jump calls `lenis.scrollTo(heading)` after syncing Lenis to the current scroll position, or `scrollIntoView` without Lenis; the URL hash is replaced, not pushed.
- `essay-toc-current`: the marked entry is the last heading whose top is at or above the scroll margin plus 8px; above the first heading nothing is marked.

## How to get to it (user POV)

- Open any essay with headings, e.g. `/writing/harness-2026-04/` (16 entries) or `/writing/2025-year-in-review/` (19).
- Wide window: the 目錄 rail beside the text. Phone or tablet: tap 目錄 under the title.
- A shared link `/writing/<slug>/#<id>`.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- Wait for the page to be interactive before clicking (`networkidle`, then `window.__lenis` set, or reduced motion): a click before hydration is a plain anchor jump, and one in the first 320ms lands a few px off while the page-enter transform runs.

- **Every essay.** At 1165 the 目錄 navigation's links equal, in order, the ids of `.essay-body :is(h2, h3)`; both outlines (rail and fold) list them; `same-afternoon` has no outline.
- **Rail.** At 1165 and 1440, light and dark: the rail starts at least 24px right of the body and inside the viewport; click the 7th link and, once the scroll settles, the heading's top is within 48px below the header's bottom, `location.hash` is `#<id>`, the link has `aria-current="location"`, the rail's top is at the sticky offset. Wheel down and up: each time the one marked link is the heading last passed. `Tab` to a link and press `Enter`: the same landing, focus on the heading.
- **Long rail.** At 1165×600, `/writing/2025-year-in-review/`: the rail's `scrollHeight` exceeds its `clientHeight`, the wheel scrolls it, and after clicking the last link the marked link is inside the rail's box.
- **Fold.** At 390×844 and 768, light and dark: the rail is hidden, the closed fold sits above the body; click `目錄`, 16 links; click one, the fold closes and the heading lands under the header; no horizontal overflow.
- **Deep link and reduced motion.** `page.goto("/writing/<slug>/#<id>")` lands on the heading; with `emulateMedia({ reducedMotion: "reduce" })` a click lands at once and `window.__lenis` is unset.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/essay-toc.mjs`. It writes 11 PASS lines to `essay-toc/steps.log`, 4 to each of `essay-toc-<1165|1440|390|768>-<light|dark>/steps.log` (with link contrast against the page), and one or two to `essay-toc-1165x600-dark`, `essay-toc-deeplink`, `essay-toc-reduced-motion` and `essay-toc-no-headings-1440-light`, with before/after captures.

## Gotchas

- Ids are Hanzi: `location.hash` and `a.hash` come back percent-encoded; `decodeURIComponent` before comparing. Look headings up with `getElementById`, not a CSS selector (ids can start with a digit, e.g. `20`).
- A native scroll in the same frame as the click (Playwright scrolls the target into view first) leaves Lenis's cached position stale; `jumpTo` syncs it with `lenis.scrollTo(window.scrollY, { immediate: true })` first. Without that the page stops short by the stale distance.
- The fold's chevron rotates over 200ms; wait before capturing the open fold.
