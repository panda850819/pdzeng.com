# Uses cabinet

`/uses/` (工具) groups tools into sections of drawers. Each drawer front is a button that slides its description open. One button opens or closes every drawer, and arrow keys move focus between fronts.

## Sub-features

- `uses-drawer` toggles one drawer front: `aria-expanded` flips and its panel shows its text.
- `uses-all` makes `全部拉開` open every drawer and relabels itself `全部收回`, which closes them all.
- `uses-keys` moves focus across fronts in the same section with ArrowRight/ArrowDown/ArrowLeft/ArrowUp, wrapping around, plus Home and End.
- `uses-count` shows a toolbar line `<sections> 區 · <drawers> 格抽屜`.

## How to get to it (user POV)

- The footer's `工具` link. It is not in the header nav.
- Open `/uses/` directly.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **One drawer.** Open `/uses/`. Take the first `.cabinet button[aria-controls]` (the first drawer front, named by its tool name) and click it. Its `aria-expanded` is `"true"` and the panel `#<aria-controls>` text is visible.
- **Close it.** Click it again. `aria-expanded` is `"false"`.
- **Open all.** Click `getByRole("button", { name: "全部拉開" })`. Every drawer front has `aria-expanded="true"` and the button now reads `全部收回` with `aria-pressed="true"`.
- **Close all.** Click `全部收回`. No front is expanded.
- **Keys.** Focus the first front and press `ArrowRight`. Focus moves to the second front. Press `End`, then `ArrowRight`, and focus wraps to the first front.
- **Proof.** Capture `closed`, `one-open` and `all-open`, and record expanded counts against the toolbar's drawer count in `steps.log`.

## Gotchas

- Panels animate open through CSS grid rows. Wait for the panel's visibility, not just the attribute.
- Arrow-key focus stays within one section's `.cabinet`, so it never jumps to the next section.
- With JS off, a `<noscript>` style shows every panel. That is intended and is not a bug to report.
