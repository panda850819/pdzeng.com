# Motion

Every page scrolls with Lenis smooth scrolling, and the footer signature writes itself once it scrolls into view. The first visit to `/` plays a terminal intro over the rendered home page. GSAP, ScrollTrigger and Lenis load as a separate chunk after hydration, so they are not part of any page's initial JS. Under `prefers-reduced-motion: reduce` none of it loads: the page scrolls natively and the signature renders complete.

## Sub-features

- `motion-deferred`: `components/motion.tsx` (in `app/layout.tsx`) imports `components/motion-runtime.ts` with `import()` inside its effects. The page HTML lists no chunk containing `GreenSock`, `ScrollTrigger` or `lenis-smooth`; the browser fetches that chunk after hydration. `tests/seo-canonical.test.js` enforces the same on every built page.
- `smooth-scroll`: Lenis (`lerp: 0.1`) driven by the GSAP ticker. `html` gets the `lenis` class, `window.__lenis` is set (the mobile menu stops and restarts it), and one wheel notch glides over many frames instead of jumping.
- `signature-reveal`: each `.sig` starts with its clip rect `.sig-reveal` at `width="0"` and animates to `760` (then the swash) when its top passes 85% of the viewport. It re-arms on every client navigation.
- `terminal-intro`: on the first visit to `/` (no `localStorage["pdzeng:terminal-intro"]`), `[data-terminal-intro]` types `whoami`, draws the signature, then removes itself and stores the flag.
- `reduced-motion`: no runtime chunk request, no `html.lenis`, signature clip stays at `760`.

## How to get to it (user POV)

- Open any page and scroll with the wheel or trackpad. Scroll to the bottom for the footer signature.
- Open `/` in a fresh browser for the terminal intro.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Intro.** `open("motion", { skipIntro: false })`, go to `/`, wait for `[data-terminal-intro]` to be visible, capture while it types and draws, then wait for it to detach. `localStorage["pdzeng:terminal-intro"]` is `"1"`.
- **Deferred chunk.** Watch chunk responses whose body matches `GreenSock|ScrollTrigger|lenis-smooth`; none of their paths appear in the page HTML's `<script src>` list.
- **Smooth scroll.** On `/about/` wait for `html.lenis` and `window.__lenis`, `mouse.wheel(0, 600)`, sample `scrollY` once per animation frame: 40 frames give 40 distinct positions.
- **Signature.** Before scrolling, `.sig-reveal` has `width="0"`; after `__lenis.scrollTo(bottom)` it reaches `760` in about 1.1s. Navigate to `/cv/` from the header: it is back at `0`.
- **Reduced motion.** `emulateMedia({ reducedMotion: "reduce" })`, load `/about/`: no `window.__lenis`, no runtime chunk, signature at `760`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/motion.mjs`. It writes `motion/steps.log` (2 PASS), `motion-scroll/steps.log` (5 PASS), `motion-reduced/steps.log` (1 PASS), captures `01-intro-typing`, `02-intro-signature`, `03-home-after-intro`, `01-footer-signature-drawn`, and empty `console-errors.txt` files.

## Gotchas

- The runtime chunk arrives a few frames after hydration. Wait for `html.lenis` before driving the wheel, or the first notch scrolls natively.
- Turbopack splits the runtime into more than one async chunk (GSAP core separately). Match on body content, not on a file name, since names change every build.
- `skipIntro` defaults to `true` in `open()`; the intro step must pass `false`.
