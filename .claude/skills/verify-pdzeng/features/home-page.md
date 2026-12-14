# Home page

`/` 首頁：hero 一句話、成果段落、公司小標籤、數字列、工作、工作之外、寫作區。每頁（含首頁）在正式 build 會各載入一次 GA4 gtag 與 Cloudflare Web Analytics beacon；`bun run dev` 不載入。

## Sub-features

- `home-hero-brief`: h1 之後、「待過」之前的 `<p class="brief">`，文字來自 `lib/home-data.ts` `heroLines` 裡 `kind: "brief"` 的那段（server HTML 直接輸出，`tests/e2e-home.test.js` 逐字鎖住）；專有名詞與數字（TONX、10 人、50 人、US$22.5M、2 個月、3 週、Yei Finance、2 位、AI、2 週、3–5 天）各包在 `<span class="nb">`（`white-space: nowrap`）裡，textContent 不變、不會斷在中間；字級比 h1 小（1280 寬 17px、390 寬 15px），最寬 34em，不造成水平捲動；首訪 terminal intro 結束後與 reduced-motion 下都直接可見。
- `home-contrast`: 首頁所有文字節點在亮暗兩種模式都至少 4.5:1；隨口說的來源膠囊（Telegram／X）用 `--ink-soft`。
- `home-mark-ring`: 暗色模式下 TONX、Yei Finance、WOO Network 小標籤的 logo 圓（`.chip img.mark`）有一圈 1px 米色描邊（`--mark-ring`），亮色模式描邊是透明。
- `home-company-links`: hero 小標籤與「工作」列表的公司連結都來自 `lib/companies.ts` 的 `companyUrl()`（TONX → tonx.ai、Yei Finance → www.yei.finance、WOO Network → woox.io、WalkinCat → walkincat.org），新分頁開；發動科技 FDC、YuStar 是純文字。
- `analytics`: `components/analytics.tsx` 用 `next/script` 載入 `googletagmanager.com/gtag/js?id=<GA_MEASUREMENT_ID>`、`gtag("config", …)` 與 `static.cloudflareinsights.com/beacon.min.js`（`data-cf-beacon` 帶 `CF_BEACON_TOKEN`），常數在 `lib/site-meta.ts`；只在 `NODE_ENV=production` 渲染。

## How to get to it (user POV)

- 打開 `/`，或點 header 的 `Panda Zeng 首頁`。
- 分析 script 在任何頁面第一次載入時出現，站內換頁不再載入。

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Contrast.** 亮暗各開一次 `/`，用 canvas 把每個文字節點的 `color` 與往上疊合的 `background-color` 轉成 sRGB 再算對比，最低值與 Telegram 膠囊都要 ≥ 4.5。
- **Ring.** 截圖解 PNG，取每個 logo 圓左緣外 1px（描邊）與 3px（小標籤底）的像素；暗色模式描邊對小標籤底、對頁面底都要 ≥ 3:1。
- **Company links.** `.hero a.chip` 與 `.jobs a.co` 的 href 等於 `companyUrl(公司名)`、`target="_blank"`；`.jobs a.co` 的數量等於有網址的職位數。
- **Analytics.** `open()` 預設攔下所有分析請求並回空 JS（見 `../SKILL.md` Drive），journey 讀 `analyticsStubbed` 計數，不送資料出去；各被請求一次、DOM 各一個 script、`dataLayer` 有 `js` 與 `config`；點 `主選單` 的 `關於` 換頁後請求數不變。
- **Hero brief.** 1280×900 與 390×844 各亮暗一次：`.hero p.brief` 文字等於 `heroLines` 的 brief、可見、字級小於 h1、左右都在視窗內且 `scrollWidth ≤ innerWidth`、11 個 `.nb` 各只佔一行（`getClientRects()` 的 top 只有一個值）、在 h1 與下一行之間有間距、hero 底到 `.split` 間距不為負。另跑首訪（`skipIntro: false`）等 `[data-terminal-intro]` 出現再 detach 後檢查同一組，以及 `emulateMedia({ reducedMotion: "reduce" })` 首訪：沒有 intro 節點、段落直接可見。
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/home-page.mjs`. It writes 6 PASS lines per scheme into `home-page-light/` and `home-page-dark/`, with `01-home-*` and `02-hero-*` captures, then 1 PASS each into `home-hero-brief-{desktop,mobile}-{light,dark}/` (`01-home-*`, `02-hero-*`), `home-hero-brief-intro/` (`01-home-after-intro`) and `home-hero-brief-reduced/` (`01-home-reduced`).

## Gotchas

- 不要讓分析請求真的送出：本機實例的瀏覽會進正式 GA4／Cloudflare 報表。journey 一律 stub。
- `out/` 的 HTML 裡 gtag 網址出現兩次：Next 的 `<link rel="preload">` 和 RSC payload 裡的 `<Script>` 元素各一，實際只載入一次；`tests/seo-structured-data.test.js` 依此計數。
- 截圖是 RGB PNG（color type 2），解碼時 bpp 取 3。
