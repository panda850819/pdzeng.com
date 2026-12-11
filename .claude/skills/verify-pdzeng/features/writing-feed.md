# Writing feed

`/writing/` (隨口說) lists short posts from Telegram and X, newest first, with a count and the latest date. The reader can switch between list and grid views, which is remembered, and load older posts 24 at a time.

## Sub-features

- `feed-list` shows the default list view with 24 items and the total count line (`<N> 則 · 最新 <date>`).
- `feed-grid` switches to cards with `格狀檢視`, and back with `列表檢視`.
- `feed-view-persist` remembers the chosen view after a reload (`localStorage["writing-view"]`).
- `feed-more` appends 24 more items with `載入更早的短貼`, until all are shown.
- `feed-item` links each item to its source post (Telegram or X).

## How to get to it (user POV)

- Choose `隨口說` in the header, or open `/writing/` directly.
- The home page's writing section links here too.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.
- The snapshot has more than 24 short posts. Today there are 947: `telegram` plus `x` in `content/writing-sources.json`.

- **List.** At `1280×900`, open `/writing/`. `列表檢視` has `aria-pressed="true"`, `main ul > li` counts 24, and the count line reads `<telegram+x> 則`.
- **Grid.** Click `getByRole("button", { name: "格狀檢視" })`. It becomes `aria-pressed="true"`, the items render as cards in two columns, and `localStorage["writing-view"]` is `"grid"`.
- **Persist.** Reload. The grid view returns, possibly after one frame of list, because the choice is read in an effect.
- **More.** Click `getByRole("button", { name: "載入更早的短貼" })`. The item count goes from 24 to 48.
- **Back to list.** Click `列表檢視`. The stored view is `"list"`.
- **Proof.** Capture `list`, `grid` and `grid-after-reload`, and record item counts and the stored view in `steps.log`.

## Gotchas

- Below 640px the view toggle is hidden (`hidden sm:flex`). Only the list view is reachable on mobile.
- The view is restored in `useEffect`, so the first paint is always the list. Wait for `aria-pressed="true"` on `格狀檢視` before you assert.
- Item links open external sites. Assert the `href`, never follow it.
- The count changes whenever `bun run sync:writing` commits new sources. Compute the expected number from the JSON, not a constant.
