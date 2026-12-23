---
name: verify-pdzeng
description: Launch and drive pdzeng.com (Panda's personal site, a Next static export served by a Cloudflare Worker) as a real local instance with headless Chrome, and capture proof — screenshots, ARIA snapshots, step logs, HTTP status/redirect lines. Use when a change to pages, components, styles, content, the site Worker or its redirects needs to be shown working in the browser, or when filling a PR body's Verification section with run evidence.
---

# verify-pdzeng

The user-facing surface is the website. Production is `out/` (from `bun run build` = velite + `next build`, `output: "export"`) served by Workers Static Assets with `workers/site/index.js` running first (301s for retired/legacy URLs, 307→308 trailing-slash). This harness reproduces that locally: `wrangler dev` with a per-run copy of `out/`, on a free port, then drives it with Playwright (`playwright-core`, system Chrome, headless, fresh profile per journey).

`bun run dev` (next dev) is NOT production-shaped: no Worker, no redirects, no trailing-slash 308. Do not verify with it.

Everything goes through one helper, run from the repo root:

```bash
P=.claude/skills/verify-pdzeng/scripts/pdz
$P launch            # bun install if needed, bun run build, snapshot out/, start wrangler dev, wait until ready
$P launch --no-build # reuse the current out/ (only when you just built it yourself)
$P doctor            # read-only health check of the live run
$P journey .claude/skills/verify-pdzeng/journeys/theme-toggle.mjs   # drive the browser
$P http /experience  # one line: "<status> <redirect target>"
$P runs              # list live runs
$P stop              # tear down the run; evidence stays
$P playwright        # install the journey runtime if needed and print its playwright-core directory (used by scripts/check-prices.ts)
```

With one live run every command finds it; with several, pass the RUN_ID as the last argument or `export PDZ_RUN=<id>`.

## Launch

`$P launch` prints `ready RUN_ID=<id> URL=http://127.0.0.1:<port> EVIDENCE=<dir>` and exits 0 only when both hold:
- `GET /` returns HTML containing this build's id (`.next/BUILD_ID`), so the static assets are served, and
- `GET /experience` returns 301, so the Worker is running, not just an asset server.

On failure it prints the tail of the wrangler log, stops what it started and exits non-zero. A build failure leaves its log at `.verify/last-build.log`.

There is no database, login or seed data. Content is checked-in (`content/`, `lib/*-data.ts`), so the instance is always fully populated. Building takes ~30–60s. The first `journey` installs the journey runtime, `playwright-core@1.65.2` and `bun@1.4.2`, into `~/.cache/verify-pdzeng/` (no browser download; it uses `/Applications/Google Chrome.app` through `channel: "chrome"`). Journeys run on that bun, not on the `bun` on your PATH. bun 1.3 closes the pipes of an exited Chrome a second time at garbage collection. That cuts the DevTools pipe of the Chrome that is open by then, and the journey never ends (oven-sh/bun#47561). After you change `BUN_VERSION` in `pdz`, run `bun test tests/verify-pdz.test.js`, then the journeys that open the most Chromes: `essay-page`, `essay-toc`, `home-page` and `writing-feed`.

Isolation: each run serves its own copy of `out/` (`.verify/runs/<id>/site`) on its own port with its own wrangler state dir, so two runs can live side by side, and rebuilding the repo does not change a running instance. To test new code, run `stop` and then `launch` again (doctor flags a stale snapshot).

## Doctor

`$P doctor` checks, read-only: the wrangler PID is alive; the listening port belongs to that PID's process tree (wrangler → node → workerd); `/` serves the snapshot's build id; the Worker answers `/experience` with `301 https://pdzeng.com/cv/`; the repo's current `.next/BUILD_ID` matches the snapshot (FAIL means your latest build isn't what's being served); the evidence dir exists. Run it first whenever anything looks off. Any FAIL means stop and relaunch rather than drive.

## Drive

Browser journeys are small ES modules in `journeys/`, run with `$P journey <file>`. Import the helpers from `../scripts/lib.mjs`:

```js
import { open, expect } from "../scripts/lib.mjs";
const { page, step, capture, done } = await open("<feature-id>", { viewport: { width: 1280, height: 900 }, colorScheme: "dark", skipIntro: true });
try {
  await step("what the user does", async () => { await page.goto("/writing/"); /* act + assert */ return { observed: "values" }; });
  await capture("01-name");            // <name>.png + <name>.aria.txt
} finally { await done(); }            // writes console-errors.txt, closes Chrome
```

- `page` has `baseURL` set, so `page.goto("/cv/")` works. Each `open()` is a fresh profile: no stored theme, writing view or intro flag.
- `step()` appends `PASS|FAIL NN label :: <returned JSON>` to `steps.log` and saves `NN-FAIL.png` on failure. Return the observed values, since the log is the proof.
- Each journey runs under a time limit of 300 seconds. The slowest journey, essay-toc, usually takes 85 to 125 s on the Mac mini. It took 222 s and still passed while other sessions overloaded the machine, because each Chrome then needs up to 30 s to exit. Set `PDZ_JOURNEY_TIMEOUT=<seconds>` to change it. A journey that runs past the limit gets SIGTERM, then SIGKILL 1 s later, with its whole process tree (bun and Chrome). `pdz journey` then prints `FAIL journey <file> timed out after <elapsed>s (limit <N>s); …` to stderr and exits 124. A stuck journey therefore ends on its own. Run `pdz journey` in the foreground and wait for its exit code. Do not background it and poll with `sleep`.
- A dead instance fails fast. `pdz journey` refuses to start (non-zero, `FAIL instance down: …; run pdz stop then pdz launch`) when the wrangler PID is gone or `/` no longer serves the build id. While a journey runs, `open()` checks the same two things every second (a gone PID at once, `/` after two failed checks in a row, 3s timeout each) and before each `step()`; on a hit it closes Chrome, so the current step logs `FAIL NN label :: instance down: <reason>` within seconds instead of waiting out a 30s Playwright timeout, and the process exits 1. `console-errors.txt` is written at `open()` and again on any exit, failed runs included. There is no auto-restart: relaunch.
- `skipIntro: true` (default) marks the home page's terminal intro (`localStorage["pdzeng:terminal-intro"]`) as seen. Pass `false` only to verify the intro itself.
- Analytics are stubbed by default. The production build loads GA4 and the Cloudflare Web Analytics beacon on every page; `open()` answers every request to `googletagmanager.com`, `google-analytics.com` and `cloudflareinsights.com` (the `ANALYTICS` export) with an empty success (scripts get empty JS, anything else 204), so no local visit reaches the real reports and the beacon's port-less CORS answer never lands in `console-errors.txt`. The `<script>` tags still render, so a journey can assert them. `analyticsStubbed` (returned by `open()`) lists the stubbed URLs. Pass `liveAnalytics: true` only when a journey must hit the real services; it then sends real hits from `127.0.0.1` into production reports.
- Use stable handles, which are the site's own ARIA names (UI is Traditional Chinese): `getByRole("navigation", { name: "主選單" })`, `getByRole("button", { name: "切換亮暗主題" })`, `getByRole("button", { name: "開啟選單" })`, `getByRole("dialog", { name: "選單" })`, `getByRole("button", { name: "列表檢視" | "格狀檢視" })`. Each feature file lists its handles.
- Redirects and status codes are an HTTP surface: use `$P http <path>`. Do not follow redirects to `https://pdzeng.com/...`, because that is production.

The feature map in `features/README.md` lists every feature and its entry points. Read the matching feature file before you write a journey. Every mapped feature has a proven journey in `journeys/<feature-id>.mjs`. To run them all: `for j in .claude/skills/verify-pdzeng/journeys/*.mjs; do $P journey "$j"; done`. Save new journeys in `journeys/` so the next run can reuse them.

## Evidence

Proof lands in `.verify/evidence/<RUN_ID>/<feature-id>/` (gitignored, kept by `stop`): `steps.log`, `*.png`, `*.aria.txt`, `console-errors.txt`, `analytics.txt`. `analytics.txt` starts with `analytics stubbed: requested N, stubbed N, sent 0` (sent = requested − stubbed, the requests that went out), then lists each requested URL; `done()` prints the same first line. For HTTP checks, save the output yourself: `$P http /blog | tee -a .verify/evidence/<RUN_ID>/legacy-redirects/http.txt`.

Proof standards:
- Drive the real user path: click the header button, don't set `data-theme` or `localStorage` yourself. Preloading state counts as setup only and is stated in the step label.
- Capture the action and the resulting state (a before and an after capture), not just the final screen.
- Check the side effect too: the stored `localStorage` key, the state after a reload, the `Location` target, not only the pixels.
- An empty `console-errors.txt` is part of the proof. Investigate any errors in it.
- `sent 0` in `analytics.txt` is part of the proof too, unless the journey passed `liveAnalytics: true`.
- Copy the key `steps.log` lines and the evidence path into the PR body's `## Verification` section. Do not add a `verifications/` file.

## Cleanup

`$P stop [RUN_ID]` kills only the process tree recorded for that run (wrangler and its node/workerd children, found by PID and never by name), warns if the port still has a listener, and deletes `.verify/runs/<id>/` (snapshot, config, wrangler state, log). It never touches `.verify/evidence/`. Run it after every attempt, failed ones included. `$P runs` shows anything left behind.

## Not covered locally

- `www.pdzeng.com → apex` and the custom-domain route live in Cloudflare config. They are not reproducible here.
- `workers/blog-redirect/` is a separate Worker for the old blog host. It is covered by `tests/blog-redirect-worker.test.js` and not served by this instance.
- Deploys (`bun run deploy`, CI) are out of scope. Never run them to verify.
