# Uses page

`/uses/` (工具) lists the services and tools Panda uses, grouped into sections (基礎設施, 開發, AI 團隊, 日常工具). Each tile names a tool and says what it is used for. Tools with a website link to it in a new tab, with the vendor's icon.

## Sub-features

- `uses-sections`: every section has a heading, an intro and at least one tile.
- `uses-tile`: every tile has a name and a use line.
- `uses-link`: linked tiles point to an `https://` vendor URL, with `target="_blank"` and `rel="noreferrer"` (which implies noopener) and a `.sr-only` `（開新分頁）` note.
- `uses-icon`: each link's icon `/uses-icons/<host>.png` loads (no broken image).

## How to get to it (user POV)

- Choose `工具` in the footer (it left the header). English: `/en/uses/`.
- Open `/uses/` directly.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Reach it.** Open `/`, check `主選單` has no `工具`, and click `工具` in `footer`. The URL ends in `/uses/` and the h1 `Uses` is visible.
- **Sections.** Every `section.uses-sec` has an `h2` and at least one `.uses-tile`. Today that is 4 sections and 29 tiles.
- **Tiles.** Every tile has non-empty `.uses-name` and `.uses-use`.
- **Links and icons.** Force every `.uses-icon` to eager loading and wait for each image. Every `a.uses-link` is https, opens in `_blank`, includes `noreferrer`, and its icon has `naturalWidth > 0`. Today that is 17 links.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/uses-page.mjs`. It writes 4 PASS lines and the `uses-top` and `uses-bottom` captures.

## Gotchas

- Icons are `loading="lazy"`. Below the fold they never load unless you scroll or force eager loading, so a naive check reports them as broken.
- A new linked tool needs its icon in `public/uses-icons/`, named after the hostname without `www.`. The icon check catches a missing one.
- Never follow vendor links. Assert attributes only.
