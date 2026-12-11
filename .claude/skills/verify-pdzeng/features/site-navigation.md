# Site navigation

Every page has a header with the name lockup (link home), five section links (工作, 隨口說, 文章, 關於, 履歷), a contact button, and the theme toggle. The link for the current section is marked. Below 640px the links collapse into a menu sheet that opens from a button and traps focus.

## Sub-features

- `nav-desktop` makes each header link load its page.
- `nav-current` gives the current section's link `aria-current="page"`.
- `nav-home` takes the `Panda Zeng 首頁` lockup back to `/`.
- `nav-mobile-open` opens the `選單` sheet from `開啟選單`, with focus on the first page link.
- `nav-mobile-close` closes the sheet with `關閉選單`, with Esc, or by choosing a link, and returns focus to the menu button.
- `nav-mobile-trap` keeps Tab and Shift+Tab inside the open sheet.

## How to get to it (user POV)

- Desktop: the links in the top center of any page.
- Mobile (under 640px): the menu button at the top right.
- Any page: the `Panda ZENG` lockup at the top left.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Desktop links.** At `1280×900`, open `/`. For each of `工作 /work/`, `隨口說 /writing/`, `文章 /substack/`, `關於 /about/` and `履歷 /cv/`, click `getByRole("navigation", { name: "主選單" }).getByRole("link", { name })`. The URL ends in that path and the clicked link has `aria-current="page"`.
- **Home.** Click `getByRole("link", { name: "Panda Zeng 首頁" })`. The URL is `/`.
- **Mobile open.** At `390×844`, open `/about/`. `主選單` is hidden. Click `getByRole("button", { name: "開啟選單" })`. `getByRole("dialog", { name: "選單" })` is visible, the button has `aria-expanded="true"`, and focus is on the sheet's first link `工作`.
- **Mobile Esc.** Press `Escape`. The dialog is gone and focus is on `開啟選單`.
- **Mobile link.** Reopen the sheet and click `履歷` inside the dialog. The URL ends in `/cv/` and the sheet is closed.
- **Proof.** Capture `desktop-current` (after the 履歷 click), `mobile-open` and `mobile-closed`, and record the URL and `aria-current` per link in `steps.log`.

## Gotchas

- Under 640px the desktop nav is `display:none`, and Playwright's `getByRole` skips hidden elements. Scope mobile clicks to the dialog.
- The menu button is an `<a href="#mnav" role="button">`. It is a button by role, not by tag.
- Page transitions animate through `app/template.tsx`. Wait for the URL (`waitForURL`), not a fixed delay.
- Links are client-side (`next/link`). Also do one `page.goto` of the target, since a direct load hits the Worker and the static file.
