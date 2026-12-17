# Writing feed

`/writing/` (隨口說) lists short posts from Telegram `@pdzeng_talk`, newest first, each linking to the original. The lede also links the X profile `https://x.com/pdzeng`; X posts themselves are not on the site. On desktop the reader can switch between list and grid views, which is remembered, and can load older posts 24 at a time.

## Sub-features

- `feed-list`: the default list view shows the newest 24 posts.
- `feed-grid`: `格狀檢視` switches to cards, and `列表檢視` switches back.
- `feed-view-persist`: the chosen view survives a reload (`localStorage["writing-view"]`).
- `feed-more`: `載入更早的短貼` fetches the next static page `/writing/items/<n>.json` (24 posts each, emitted by `app/writing/items/[page]/route.ts`) and appends it. It disappears once every page is loaded. Only the first 24 posts are in the `/writing/` HTML and its RSC payload.
- `feed-item`: each post links to its Telegram source (`https://t.me/pdzeng_talk/<id>`); no item links to an `x.com/…/status/…` post.

## How to get to it (user POV)

- Choose `隨口說` in the header, or open `/writing/`.
- The home page's writing section links here too.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- The snapshot has more than 48 short posts. Today there are about 850.

- **List.** At `1280×900`, open `/writing/`. `getByRole("button", { name: "列表檢視" })` has `aria-pressed="true"`, and the last `main ul` has 24 `li`.
- **Grid.** Click `getByRole("button", { name: "格狀檢視" })`. It becomes `aria-pressed="true"` and `localStorage["writing-view"]` is `"grid"`.
- **Persist.** Reload. `格狀檢視` becomes pressed again.
- **More.** Click `getByRole("button", { name: "載入更早的短貼" })`. The page fetches `/writing/items/1.json` (200) and there are now 48 items, the 24 new ones linking to `https://t.me/pdzeng_talk/…`.
- **Back to list.** Click `列表檢視`. The stored view is `"list"`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/writing-feed.mjs`. It writes 5 PASS lines (the first also checks every post links to `t.me/pdzeng_talk` and the lede links `x.com/pdzeng`) and the `list`, `grid`, `grid-after-reload` and `grid-after-more` captures.

## Gotchas

- Below 640px the view toggle is hidden (`hidden sm:flex`). Mobile users only get the list.
- The saved view is applied in `useEffect`, so first paint is always the list. Wait for `aria-pressed="true"` on `格狀檢視`, not a fixed delay.
- There is no on-page count. Don't assert a total. The number changes with every `sync:writing` commit.
- `$P http /writing/items/1.json` prints `200`. Pages start at 1; page 0 is inlined in `/writing/`.
- Post links open Telegram. Assert the `href` and never follow it.
