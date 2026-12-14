# Motion

Every page scrolls with Lenis smooth scrolling, and the footer signature writes itself once it scrolls into view. The first visit to `/` plays a terminal intro over the rendered home page. GSAP, ScrollTrigger and Lenis load as a separate chunk after hydration, so they are not part of any page's initial JS. Under `prefers-reduced-motion: reduce` none of it loads: the page scrolls natively and the signature renders complete.

## Sub-features

- `motion-deferred`: `components/motion.tsx` (in `app/layout.tsx`) imports `components/motion-runtime.ts` with `import()` inside its effects. The page HTML lists no chunk containing `GreenSock`, `ScrollTrigger` or `lenis-smooth`; the browser fetches that chunk after hydration. `tests/seo-canonical.test.js` enforces the same on every built page.
- `smooth-scroll`: Lenis (`lerp: 0.1`) driven by the GSAP ticker. `html` gets the `lenis` class, `window.__lenis` is set (the mobile menu stops and restarts it), and one wheel notch glides over many frames instead of jumping.
- `signature-reveal`: each `.sig` starts with its clip rect `.sig-reveal` at `width="0"` and animates to `760` (then the swash) when its top passes 85% of the viewport. It re-arms on every client navigation.
- `terminal-intro`: on the first visit to `/` (no `localStorage["pdzeng:terminal-intro"]`), `[data-terminal-intro]` types `whoami`, draws the signature, then removes itself and stores the flag.
- `reduced-motion`: no runtime chunk request, no `html.lenis`, signature clip stays at `760`. In CSS one `@media (prefers-reduced-motion: reduce)` block at the end of `app/globals.css` turns off every animation, finishes transitions in 1ms, and turns off hover lifts.
- `motion-tokens`: CSS motion uses `--ease-standard`, `--ease-out` (or `linear`) and `--duration-fast/base/slow/long` (120/200/320/700ms) from `@theme`; Tailwind `transition` defaults to fast + standard.
- `runtime-load-failure`: when the runtime chunk fails to load, `components/motion.tsx` swallows only the `ChunkLoadError` (any other error still surfaces). The page keeps native scroll, the signature stays at `760`, and no `pageerror` fires on load or on client navigation.
- `scroll-lock`: `lib/scroll-lock.ts` holds whether page scroll is locked. The mobile menu sets it (`html` `overflow: hidden`); Lenis follows it from the moment it is created, so a menu opened before the runtime arrives still gets a stopped Lenis, and closing the menu restarts it.

## How to get to it (user POV)

- Open any page and scroll with the wheel or trackpad. Scroll to the bottom for the footer signature.
- Open `/` in a fresh browser for the terminal intro.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Intro.** `open("motion", { skipIntro: false })`, go to `/`, wait for `[data-terminal-intro]` to be visible, capture while it types and draws, then wait for it to detach. `localStorage["pdzeng:terminal-intro"]` is `"1"`.
- **Deferred chunk.** Watch chunk responses whose body matches `GreenSock|ScrollTrigger|lenis-smooth`; none of their paths appear in the page HTML's `<script src>` list.
- **Smooth scroll.** On `/about/` wait for `html.lenis` and `window.__lenis`, `mouse.wheel(0, 600)`, sample `scrollY` once per animation frame: 40 frames give 40 distinct positions.
- **Signature.** Before scrolling, `.sig-reveal` has `width="0"`; after `__lenis.scrollTo(bottom)` it reaches `760` in about 1.1s. Navigate to `/cv/` from the footer's 履歷: it is back at `0`.
- **Runtime chunk fails.** Route every `/_next/static/chunks/*.js` response whose body matches the runtime pattern to `abort("failed")`. On `/about/`: zero `pageerror`, `window.__lenis` unset, a wheel notch scrolls natively, signature at `760`; navigate to `/cv/`: still zero.
- **Menu before runtime.** 390×844, CDP Slow 4G (562.5ms latency, 1.4Mbps × 0.9) plus 4x CPU. Go to `/about/`, open the menu as soon as `html.js-hdr` appears (`window.__lenis` still unset), wait for `__lenis`: `isStopped` is `true` and a wheel notch leaves `scrollY` at `0`. Close the menu: `isStopped` is `false` and a wheel notch glides over 40 distinct positions.
- **Reduced motion.** `emulateMedia({ reducedMotion: "reduce" })`, load `/about/`: no `window.__lenis`, no runtime chunk, signature at `760`.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/motion.mjs`. It writes `motion/steps.log` (2 PASS), `motion-scroll/steps.log` (5 PASS), `motion-reduced/steps.log` (1 PASS), `motion-runtime-blocked/steps.log` (2 PASS), `motion-menu-race/steps.log` (3 PASS), captures `01-intro-typing`, `02-intro-signature`, `03-home-after-intro`, `01-footer-signature-drawn`, `01-menu-open-after-runtime`, and empty `console-errors.txt` files except `motion-runtime-blocked`, whose only lines are Chrome's `Failed to load resource: net::ERR_FAILED` for the fetches the journey aborts (the journey asserts nothing else is there).

## Gotchas

- The runtime chunk arrives a few frames after hydration. Wait for `html.lenis` before driving the wheel, or the first notch scrolls natively.
- Turbopack splits the runtime into more than one async chunk (GSAP core separately). Match on body content, not on a file name, since names change every build.
- `skipIntro` defaults to `true` in `open()`; the intro step must pass `false`.
