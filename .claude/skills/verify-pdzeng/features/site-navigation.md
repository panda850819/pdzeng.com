# Site navigation

Every page has a header with the name lockup (link home), five links (寫作, 關於, 合作方式, Side Projects, 新聞↗), the `預約聊聊` contact button (Calendly), the `EN` / `中` language switch and the theme toggle. 寫作 opens 文章 (`/substack/`) and stays current on both writing tabs (文章 `/substack/`, 隨口說 `/writing/`, switched by the `寫作分頁` tabs at the top of each page) and on essay pages (`/writing/<slug>/`, see `essay-page.md`); 關於 stays current on `/cv/`. 新聞 goes out to https://news.pdzeng.com/ in a new tab. The footer repeats the same items with the same names and links, plus 首頁, 工具 and 履歷, and the same `預約聊聊` button. Every main page exists in English under `/en/` (`/en/`, `/en/about/`, `/en/projects/`, `/en/substack/`, `/en/writing/`, `/en/uses/`, `/en/now/`, `/en/cv/`, `/en/work-with-me/`); the switch goes to the same page in the other language, and the Worker serves `/en/` pages with `<html lang="en">`. Below 640px the links collapse into a menu sheet that opens from a button and traps focus.

## Sub-features

- `nav-desktop`: 寫作, 關於, 合作方式 and Side Projects load their pages; the header has no 工具 or 履歷.
- `nav-current`: the current section's link has `aria-current="page"`, after both client navigation and a direct load; 寫作 on both writing tabs, 關於 on `/cv/`.
- `nav-writing-tabs`: `getByRole("navigation", { name: "寫作分頁" })` lists 文章 then 隨口說 on both pages, current tab marked.
- `nav-writing-meta`: `/substack/`, `/writing/` and their `/en/` twins each have their own `<title>` and description that say what a reader gets, and a canonical to themselves. The visible h1 stays 文章 / 隨口說 (Essays / Notes).
- `nav-subscribe`: `到 Substack 訂閱 →` on `/substack/` (`Subscribe on Substack →` on `/en/substack/`) and the footer's `Newsletter` both open `SUBSTACK_SUBSCRIBE` from `lib/site-links.ts` (`https://pdzeng.substack.com/subscribe`) in a new tab.
- `nav-home`: the `Panda Zeng 首頁` lockup returns to `/` (`/en/` on English pages).
- `nav-news`: `新聞` in the header, the mobile sheet and the footer links to https://news.pdzeng.com/ with `target="_blank"`, a visible ↗ (the shared `components/icon.tsx` arrow, `aria-hidden`) and a `.sr-only` `（開新分頁）`, so its accessible name is `新聞 （開新分頁）`. The journey checks the href and does not follow it.
- `nav-footer`: footer page list = 首頁, the four header items (same names and hrefs), 工具, 履歷.
- `nav-cta`: the header and footer CTAs are both `預約聊聊` → https://calendly.com/pdzeng/meetings.
- `nav-language`: `EN（切換到英文版）` on a zh page opens its `/en/` twin (English nav `Writing, Projects, About, News`, `html[lang=en]`, `hreflang="zh-Hant"` alternate back); `中 (switch to Chinese)` returns. Pages with no twin (404, styleguide) switch to the other home.
- `nav-mobile-open`: `開啟選單` opens the `選單` sheet with focus on the first page link (寫作).
- `nav-mobile-trap`: Tab and Shift+Tab stay inside the open sheet.
- `nav-mobile-close`: Esc closes the sheet and returns focus to the menu button. Choosing a link also closes it.
- `page-enter`: `app/template.tsx` wraps every page in `.page-enter`, a CSS keyframe (`app/globals.css`) that slides the page up 12px over 0.32s (`--duration-slow`) on each load and client navigation. Under `prefers-reduced-motion: reduce` it has `animation: none`.

## How to get to it (user POV)

- Desktop: the links in the top center of any page; the language switch and theme toggle at the top right.
- Mobile (under 640px): the menu button at the top right; `EN` / `中` stays in the bar.
- Any page: the `Panda ZENG` lockup at the top left. The footer list at the bottom.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Desktop links.** At `1280×900`, open `/`. The `主選單` links are exactly `寫作, 關於, 合作方式, Side Projects, 新聞`. Click `寫作 /substack/`, `關於 /about/`, `合作方式 /work-with-me/`, `Side Projects /projects/`; each time the URL ends in that path and the link has `aria-current="page"`.
- **Writing tabs.** On `/substack/` the `寫作分頁` tabs read `文章, 隨口說`. Click `隨口說`: URL `/writing/`, the tab and the header's 寫作 both `aria-current="page"`.
- **Writing metadata.** Open the four pages. Titles and descriptions are all different, and each canonical is `https://pdzeng.com` plus the path.
- **Subscribe.** With `https://pdzeng.substack.com/` answered by a route stub, click the subscribe link in `main` and `Newsletter` in the footer on `/substack/` and `/en/substack/`. Each popup's URL is `https://pdzeng.substack.com/subscribe`.
- **Home.** Click `getByRole("link", { name: "Panda Zeng 首頁" })`. The path is `/`.
- **News.** `getByRole("link", { name: /^新聞\s*（開新分頁）$/ })` in `主選單` has `href="https://news.pdzeng.com/"` and `target="_blank"`; the footer's has the same href.
- **Footer and CTA.** The footer's first list (text without `.sr-only` and `aria-hidden`) is `首頁, 寫作, 關於, 合作方式, Side Projects, 新聞, 工具, 履歷`, hrefs equal to the header's for shared names. Visible `a.cta` are two `預約聊聊` links to Calendly.
- **Direct load.** `page.goto("/cv/")`. Only `關於` has `aria-current="page"`.
- **Language.** For `/`, `/about/`, `/projects/`, `/substack/`, `/writing/`, `/uses/`: click `getByRole("link", { name: /^EN\s*（切換到英文版）$/ })`, the path is the `/en/` twin, `document.documentElement.lang === "en"`, the `Main` nav reads `Writing, Projects, About, News`, `link[rel=alternate][hreflang=zh-Hant]` points at the zh page; then `/^中\s*\(switch to Chinese\)$/` goes back.
- **Mobile open.** At `390×844`, open `/about/`. `主選單` is hidden and `.topright` fits between the lockup and 390px. Click `getByRole("button", { name: "開啟選單" })`. `getByRole("dialog", { name: "選單" })` shows, the button has `aria-expanded="true"`, and focus is on `寫作`.
- **Trap.** Press Tab once per focusable item in the sheet. Focus is still inside `#mnav`.
- **Esc.** Press `Escape`. The dialog hides and focus is on `開啟選單`.
- **Mobile link.** Reopen the sheet and click `Side Projects` inside the dialog. The URL ends in `/projects/` and the sheet is hidden.
- **Page enter.** With `page.emulateMedia({ reducedMotion })`, open `/` and then click `關於`. With `no-preference`, `.page-enter` has `animation-name: page-enter` (0.32s). With `reduce`, it has `animation-name: none`, no running animations and `transform: none`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/site-navigation.mjs`. It writes `site-navigation/desktop/` (14 PASS, `desktop-writing-tabs`, `desktop-subscribe-zh`, `desktop-subscribe-en`), `site-navigation/language/` (6 PASS, `en-home`), `site-navigation/mobile/` (5 PASS, `mobile-open`, `mobile-closed`), and `site-navigation/page-enter-no-preference/` and `site-navigation/page-enter-reduce/` (2 PASS each).

## Gotchas

- Under 640px the desktop nav is `display:none`, and `getByRole` skips hidden elements. Scope mobile clicks to the dialog.
- The menu button is `<a href="#mnav" role="button">`. It is a button by role, not by tag.
- Chrome joins a link's text and its `.sr-only` note with a space in the accessible name (`新聞 （開新分頁）`); match with `\s*`, or read names with `firstChild.textContent`.
- The static `out/en/**.html` still says `<html lang="zh-Hant">` (one root layout); `workers/site/index.js` rewrites it with HTMLRewriter, so only a Worker-backed run (`$P launch`) shows `lang="en"`. `bun run dev` does not.
- The old `/cv/en/` is a Worker 301 to `/en/cv/` (see legacy-redirects).
- Page transitions animate through `app/template.tsx` (CSS only). Wait for the URL, not a fixed delay.
