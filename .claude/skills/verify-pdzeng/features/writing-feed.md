# Writing feed

`/writing/` (隨口說) lists short posts from Telegram `@pdzeng_talk`, newest first, each linking to the original. The lede also links the X profile `https://x.com/pdzeng`; X posts themselves are not on the site. On desktop the reader can switch between list and grid views, which is remembered, and can load older posts 24 at a time.

## Sub-features

- `feed-list`: the default list view shows the newest 24 posts.
- `feed-grid`: `格狀檢視` switches to cards, and `列表檢視` switches back.
- `feed-view-persist`: the chosen view survives a reload (`localStorage["writing-view"]`).
- `feed-more`: `載入更早的短貼` fetches the next static page `/writing/items/<n>.json` (24 posts each, emitted by `app/writing/items/[page]/route.ts`) and appends it. It disappears once every page is loaded. Only the first 24 posts are in the `/writing/` HTML and its RSC payload.
- `feed-item`: each post links to its Telegram source (`https://t.me/pdzeng_talk/<id>`) through its text (`a.post-link`, stretched over the whole row or card); no post link points at an `x.com/…/status/…` post.
- `feed-source-card`: when a post's link preview leads somewhere other than the post, it is a second link (`a.source-card`, new tab, `rel="noreferrer"`, at least 44px tall) to that page, raised above the stretched post link; links never nest. Telegram's own link preview is used when it exists; a post whose text has a link but no Telegram preview gets a card named by the link's host without `www.` (`lib/link-preview.ts` `sourceCardFromText`, applied in sync and to the archive when the page builds). An image-only preview (target is the post itself) with no link in the post text stays inside the single post link. An image-only preview whose text has a link (5345 `git-wrapped.com`, 5347 `ai.sat.cool`) gets the same host-named card, computed at render time by `sourceCardFor` so archived posts get it too; its image (`postImageFor`) stays with the post under the stretched Telegram link, in the right column in list view and above the card in grid view, never inside the card. A post whose text is only a link has no visible heading; its post link is named `在 Telegram 看原貼文` (`Open the original Telegram post` on `/en/writing/`). Keyboard: Tab reaches the post link (outline on the whole row or card), then the card (its own outline).
- `feed-image-source-card`: the image-only-with-link case above, on its own so the journey can prove both click targets.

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
- **Source card.** In list (1280 and 390) and grid (1280, zh and `/en/writing/`), with the view preloaded in `localStorage` as setup, loading older pages until the example shows: `a a` matches nothing; the newest post without a Telegram preview whose text has words besides a link to a non-`t.me` page (5421 today; it moves as posts sync) has a post link to its `t.me` URL and a card to the page; clicking the card opens the page, clicking the post text or the date opens Telegram (every `https:` request except analytics is answered by a route stub, and Telegram CDN images by a 1×1 PNG, so nothing leaves the machine); Tab from the post link lands on the card, each with a `solid 2px` outline; a native preview row has exactly `[post, preview target]` links and an image-only row with no link in its text (5412) has `[post]`. At 1280 (zh list, zh grid, en list, en grid), hovering an image-only post's image and clicking it opens its `t.me` post: preview images are `pointer-events: none`, so the hover zoom (`scale`, which lifts the image into its own layer above the stretched link) never catches the click.
- **Image with a link.** Same five view/viewport combinations: load older pages until 5345 and 5347 show; `a a` matches nothing; each row's links are exactly `[t.me post, card target]`, the card has no `<img>` and is at least 44px tall; clicking the card opens `git-wrapped.com/` or the `ai.sat.cool/…#s2` page; clicking the date opens the `t.me` post; hovering the image and clicking its center hits the `t.me` post link (`elementFromPoint`) and opens it.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/writing-feed.mjs`. It writes 5 PASS lines into `writing-feed/` (the first also checks every post link goes to `t.me/pdzeng_talk` and the lede links `x.com/pdzeng`) with the `list`, `grid`, `grid-after-reload` and `grid-after-more` captures, then 6 PASS lines each into `writing-feed-source-card-{zh-list-1280,zh-grid-1280,en-list-1280,en-grid-1280}/` and 5 into `writing-feed-source-card-zh-list-390/` (no hover there) with `01-<view>`, `02-<view>-focus-post` and `03-<view>-focus-card` captures, then 5 PASS lines each into `writing-feed-image-card-{zh-list-1280,zh-grid-1280,zh-list-390,en-list-1280,en-grid-1280}/` with `5345-<view>` and `5347-<view>` captures.

## Gotchas

- Below 640px the view toggle is hidden (`hidden sm:flex`). Mobile users only get the list.
- The saved view is applied in `useEffect`, so first paint is always the list. Wait for `aria-pressed="true"` on `格狀檢視`, not a fixed delay.
- There is no on-page count. Don't assert a total. The number changes with every `sync:writing` commit.
- `$P http /writing/items/1.json` prints `200`. Pages start at 1; page 0 is inlined in `/writing/`.
- Post links open Telegram and cards open other sites. Assert the `href`; to prove a click target, stub the host with `context.route` and read the popup URL, as the journey does. Never let a click reach the real site.
- Which post is the no-preview example moves as new posts sync. The journey picks the newest such post from `content/writing-sources.json` and clicks `載入更早的短貼` / `Load older posts` until it shows, so it does not depend on the first page.
- Telegram CDN image URLs expire. Without the PNG stub an old post's image fails to load and `PreviewImage` removes it, so the hover-click steps would have nothing to hover.
- A grid card can be taller than the viewport. Scroll each click target to the center first, or the fixed header covers it and the click lands on the header.
