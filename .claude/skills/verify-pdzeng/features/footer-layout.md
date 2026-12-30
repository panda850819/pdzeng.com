# Footer layout

The footer card holds three things side by side on a desktop: the 頁面 / Pages list on the left, the green `pdzeng` signature with the `預約聊聊` button under it in the middle, and the 找我 / Find me list on the right. Both lists hang from the same top line, so their kickers and first links sit at the same height whatever the item count (8 pages against 7 find-me links). Every link is a target at least 44px tall with a visible gap to the next, all labels use the same condensed uppercase display face (Chinese glyphs fall back to the body face), and the 新聞 ↗ arrow hangs off the label so the label stays centred in its column. At 760px and below the card stacks signature, button, then the two lists side by side. Below 640px the header's menu sheet lists the profiles (without GitHub and Email) under 找我, left-aligned with their kicker; on a screen too short for the whole sheet it scrolls by wheel or touch, starting at the top, down to the `預約聊聊` button. The open menu stops Lenis, which swallows wheel and touch moves everywhere except inside `data-lenis-prevent`, so the sheet carries that attribute.

## Sub-features

- `footer-align`: `.fcols ul` kicker tops and first-link tops differ by at most 2px at 1440, 1280, 1165, 1024, 900, 761 and 760, 600, 390, 320.
- `footer-spacing`: every footer link is at least 44×44px; the gap between one label's text box and the next is at least 8px.
- `footer-inset`: the left list's leftmost box is at least the card's `padding-left` from the card edge, the right list's rightmost box at least `padding-right`.
- `footer-news-arrow`: on desktop the 新聞 / News label's text centre is within 1px of its column's centre.
- `footer-overflow`: no page or card horizontal overflow, and no footer text box overlaps another or the signature/button, in zh and en, light and dark.
- `menu-socials`: in the menu sheet at 390×844, 320×568 and 639×900, each profile link is at least 44px tall and starts on the 找我 kicker's left edge; nothing leaves the sides; the sheet's top is never cut off; with Lenis stopped by the open menu, a sheet taller than the screen (320×568) scrolls with the mouse wheel and with a touch swipe until `預約聊聊` is hittable (`elementFromPoint` at its centre is the button).

## How to get to it (user POV)

- Scroll to the bottom of any page.
- Below 640px, tap the menu button (`開啟選單` / `Open menu`) at the top right.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Footer, per width.** Open `/` and `/en/`, set each viewport width (height 900 above 760px, 844 at or below), scroll `.fcard` into view, and read in the page: `.fcols ul .kicker` rects, each `li a` rect (target) and its text `Range` rect (label), `.fsig` and `.fcta` rects, `.fcard` padding, and `scrollWidth - clientWidth` of the document and the card.
- **Menu.** At each menu size, open `/` or `/en/`, wait for `window.__lenis`, click the menu button, and read `#mnav .social a` rects against `#mnav .social .kicker`. Check `window.__lenis.isStopped` is true, then scroll as a user: `page.mouse.wheel` over the sheet, read the CTA; put the sheet back at the top (setup), swipe up with `Input.synthesizeScrollGesture` (`gestureSourceType: "touch"`) over CDP, read the CTA again. Never set `scrollTop` to scroll: that bypasses Lenis and hides the bug.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/footer-layout.mjs`. It opens two profiles (`colorScheme` dark, then light) and writes `footer-layout/dark/` and `footer-layout/light/`, 32 PASS each (20 footer steps, 12 menu steps: layout and wheel/touch reach at each size), each with the measured numbers (`kickerTopDiff`, `firstLinkTopDiff`, `lineBox`, `textGap`, `hitHeight`, insets, overflow). Captures: `footer-zh-1165`, `footer-zh-390`, `footer-zh-761` (dark), `footer-en-1165`, `footer-en-390` (light), each `.png` plus `.aria.txt`, and `menu-zh-390.png`, `menu-en-390.png` (dark).

## Gotchas

- The signature draws itself when the footer scrolls into view; the journey waits for `.sig-reveal` width `760` before a capture, or the screenshot shows half a signature. Measurements do not depend on it.
- A label's `Range` rect is the font's content box, taller than its line box at `leading-tight`, so the menu's big page links are compared by their `li` boxes for overlap, not their text.
- Lenis only runs with motion allowed; under `prefers-reduced-motion: reduce` the sheet scrolls natively, so a reduced-motion run cannot catch a missing `data-lenis-prevent`. The journey runs with default motion and asserts Lenis is stopped.
- The journey keeps going after a failed step and fails at the end with the count, so one run lists every width and locale that breaks.
