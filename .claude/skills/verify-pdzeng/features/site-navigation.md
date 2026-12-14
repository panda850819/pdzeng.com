# Site navigation

Every page has a header with the name lockup (link home), seven links (隨口說, 文章, 新聞, 專案, 工具, 關於, 履歷; 新聞 goes out to https://news.pdzeng.com/), a contact button, and the theme toggle. The link for the current section is marked. Below 640px the links collapse into a menu sheet that opens from a button and traps focus.

## Sub-features

- `nav-desktop`: each header link loads its page.
- `nav-current`: the current section's link has `aria-current="page"`, after both client navigation and a direct load.
- `nav-home`: the `Panda Zeng 首頁` lockup returns to `/`.
- `nav-news`: `新聞` in the header, the mobile sheet and the footer links to https://news.pdzeng.com/ (an external site, so the journey checks the href and does not follow it).
- `nav-mobile-open`: `開啟選單` opens the `選單` sheet with focus on the first page link.
- `nav-mobile-trap`: Tab and Shift+Tab stay inside the open sheet.
- `nav-mobile-close`: Esc closes the sheet and returns focus to the menu button. Choosing a link also closes it.
- `page-enter`: `app/template.tsx` wraps every page in `.page-enter`, a CSS keyframe (`app/globals.css`) that slides the page up 12px over 0.4s on each load and client navigation. Under `prefers-reduced-motion: reduce` it has `animation: none`.

## How to get to it (user POV)

- Desktop: the links in the top center of any page.
- Mobile (under 640px): the menu button at the top right.
- Any page: the `Panda ZENG` lockup at the top left.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Desktop links.** At `1280×900`, open `/`. Click each of `隨口說 /writing/`, `文章 /substack/`, `專案 /projects/`, `工具 /uses/`, `關於 /about/` and `履歷 /cv/` in `getByRole("navigation", { name: "主選單" })`. Each time, the URL ends in that path and the link has `aria-current="page"`.
- **News.** On the desktop page, `新聞` in `主選單` and in `footer` both have `href="https://news.pdzeng.com/"`.
- **Home.** Click `getByRole("link", { name: "Panda Zeng 首頁" })`. The path is `/`.
- **Direct load.** `page.goto("/cv/")`. `履歷` has `aria-current="page"`.
- **Mobile open.** At `390×844`, open `/about/`. `主選單` is hidden. Click `getByRole("button", { name: "開啟選單" })`. `getByRole("dialog", { name: "選單" })` shows, the button has `aria-expanded="true"`, and focus is on `隨口說`.
- **Trap.** Press Tab once per focusable item in the sheet (12 today). Focus is still inside `#mnav`.
- **Esc.** Press `Escape`. The dialog hides and focus is on `開啟選單`.
- **Mobile link.** Reopen the sheet and click `履歷` inside the dialog. The URL ends in `/cv/` and the sheet is hidden.
- **Page enter.** With `page.emulateMedia({ reducedMotion })`, open `/` and then click `關於`. With `no-preference`, `.page-enter` has `animation-name: page-enter` (0.4s). With `reduce`, it has `animation-name: none`, no running animations and `transform: none`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/site-navigation.mjs`. It writes `site-navigation/desktop/` (10 PASS, `desktop-current`), `site-navigation/mobile/` (5 PASS, `mobile-open`, `mobile-closed`), and `site-navigation/page-enter-no-preference/` and `site-navigation/page-enter-reduce/` (2 PASS each).

## Gotchas

- Under 640px the desktop nav is `display:none`, and `getByRole` skips hidden elements. Scope mobile clicks to the dialog.
- The menu button is `<a href="#mnav" role="button">`. It is a button by role, not by tag.
- Page transitions animate through `app/template.tsx` (CSS only). Wait for the URL, not a fixed delay.
- `/work/` is no longer in the nav. It redirects to `/about/` (see legacy-redirects).
- The footer has its own, shorter link list. It is not covered here.
