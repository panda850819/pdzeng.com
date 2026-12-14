# Theme toggle

The header's 亮暗 button switches the whole site between dark and light. The choice is stored and survives reloads and navigation. With nothing stored, the system color scheme decides.

## Sub-features

- `theme-default` follows `prefers-color-scheme` when nothing is stored.
- `theme-flip` switches the page colors on click.
- `theme-state`: the button has `aria-pressed` (true while dark), set after the page runs and kept in step with clicks and the system scheme.
- `theme-persist` keeps the choice after a reload with no flash of the other theme, and on other pages.

## How to get to it (user POV)

- Choose the `亮暗` button at the top right of any page. It is visible at every viewport width.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Default.** Open `/about/` with `colorScheme: "dark"`. `document.documentElement.dataset.theme` is unset, the body background is the dark `oklch(0.24 …)`, and the button has `aria-pressed="true"`.
- **Flip.** Click `getByRole("button", { name: "切換亮暗主題" })`. `data-theme` becomes `light`, `localStorage.theme` is `"light"`, `aria-pressed` is `"false"`, and once the transition settles the body background is `oklch(0.962 …)`.
- **Persist.** Reload. `data-theme` is still `light` and the background is light on first read.
- **Navigate.** Click `履歷` in `footer` (it left the header). The URL ends in `/cv/` and the page is still light.
- **Flip back.** Click the button again. `localStorage.theme` is `"dark"`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/theme-toggle.mjs`. It writes `steps.log` with 5 PASS lines, `01-before`, `02-after-toggle` and `03-cv-light` (each `.png` and `.aria.txt`), and an empty `console-errors.txt`.

## Gotchas

- The body background animates. A read right after the click returns an interpolated `oklab(…)` value, so wait until two reads agree (the journey's `bg()` does this).
- The pre-paint inline script in `app/layout.tsx` applies the stored theme. A flash would show up as a dark first read after the reload.
- Starting with `colorScheme: "light"` makes the first click go to dark. Assert the direction against the starting scheme.
