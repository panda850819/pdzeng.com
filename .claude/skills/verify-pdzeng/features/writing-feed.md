# Writing feed

`/writing/` (隨口說) lists short posts from Telegram `@pdzeng_talk` and X `@pdzeng`, newest first, each linking to the original. On desktop the reader can switch between list and grid views, which is remembered, and can load older posts 24 at a time.

## Sub-features

- `feed-list`: the default list view shows the newest 24 posts.
- `feed-grid`: `格狀檢視` switches to cards, and `列表檢視` switches back.
- `feed-view-persist`: the chosen view survives a reload (`localStorage["writing-view"]`).
- `feed-more`: `載入更早的短貼` appends 24 more posts. It disappears once every post is shown.
- `feed-item`: each post links to its Telegram or X source.

## How to get to it (user POV)

- Choose `隨口說` in the header, or open `/writing/`.
- The home page's writing section links here too.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- The snapshot has more than 48 short posts. Today there are about 970.

- **List.** At `1280×900`, open `/writing/`. `getByRole("button", { name: "列表檢視" })` has `aria-pressed="true"`, and the last `main ul` has 24 `li`.
- **Grid.** Click `getByRole("button", { name: "格狀檢視" })`. It becomes `aria-pressed="true"` and `localStorage["writing-view"]` is `"grid"`.
- **Persist.** Reload. `格狀檢視` becomes pressed again.
- **More.** Click `getByRole("button", { name: "載入更早的短貼" })`. There are now 48 items.
- **Back to list.** Click `列表檢視`. The stored view is `"list"`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/writing-feed.mjs`. It writes 5 PASS lines and the `list`, `grid` and `grid-after-reload` captures.

## Gotchas

- Below 640px the view toggle is hidden (`hidden sm:flex`). Mobile users only get the list.
- The saved view is applied in `useEffect`, so first paint is always the list. Wait for `aria-pressed="true"` on `格狀檢視`, not a fixed delay.
- There is no on-page count. Don't assert a total. The number changes with every `sync:writing` commit.
- Post links open Telegram or X. Assert the `href` and never follow it.
