# Home page

`/` 首頁（英文版 `/en/`）：hero 一句話（靠左、display 字級）、「待過」「平常寫」兩行與扁平公司小標籤、hero 內的現況一行、數字列、01 案例、02 工作、03 工作之外、04 寫作區（文章在前、隨口說 3 則在後）。每頁（含首頁）在正式 build 會各載入一次 GA4 gtag 與 Cloudflare Web Analytics beacon；`bun run dev` 不載入。

## Sub-features

- `home-hero-lines`: h1 下面沒有成果段落（沒有 `.brief`，成果數字在 CV 頁）。「待過…」「平常寫…」兩行（`.hero p.stmt`）字級比 h1 小、比內文大（1280 寬 h1 34px／兩行 26px；390 寬 24px／20px）；小標籤（`.chip`）字級是所在行的 0.8 倍，垂直置中對齊旁邊文字（`vertical-align: middle`）；不造成水平捲動；首訪 terminal intro 結束後與 reduced-motion 下都直接可見。
- `home-contrast`: 首頁所有文字節點在亮暗兩種模式都至少 4.5:1；隨口說的來源膠囊（Telegram）用 `--color-muted`。
- `home-mark-ring`: 暗色模式下 TONX、Yei Finance、WOO Network 小標籤的 logo 圓（`.chip img.mark`）有一圈 1px 米色描邊（`--mark-ring`），亮色模式描邊是透明。
- `home-company-links`: hero 小標籤與「工作」列表的公司連結都來自 `lib/companies.ts` 的 `companyUrl()`（TONX → tonx.ai、Yei Finance → www.yei.finance、WOO Network → woox.io、WalkinCat → walkincat.org），新分頁開；發動科技 FDC、YuStar 是純文字。
- `home-status`: 現況是 hero 裡的一行（`.hero .avail`，霓虹圓點＋文字），沒有滿版色帶；文字是 `lib/home-data.ts` 的 `AVAILABILITY`（「目前開放：營運與 AI 導入的全職或顧問合作。其他合作或想法也歡迎約個 Call 聊聊。」），「約個 Call 聊聊」連 Calendly、新分頁開；下一行是「合作方式 →」（連 `/work-with-me/`）與 `AVAILABILITY_UPDATED` 的「更新於 YYYY-MM-DD」。hero 靠左對齊，h1 用 `--text-display`。
- `home-cases`: 「01 案例」兩張卡片，資料來自 `content/work/`（`aboutCases`），每張先放 `caseResultBySlug` 的一個數字（團隊 10 → 50 人、月結 2 週 → 3–5 天），連到 `/about/#<slug>`。
- `home-posts-filter`: 首頁隨口說只放標題（`writingHeadline`）至少 8 字、且不是裸網址的最新 3 則；`/writing/` 照常列全部。
- `home-posts-source`: 隨口說每則是一個連到 Telegram 原貼文的連結；預覽連到別處的貼文，下面另有一個來源連結（`.posts a.src`，顯示 `siteName` 加 ↗、新分頁開、至少 44px 高），兩個連結並排不巢狀；`在 Telegram 沒預覽但內文有網址` 的貼文，以及 Telegram 只給附圖（預覽連回貼文本身）但內文有網址的貼文，都用網址的主機名當來源（`lib/link-preview.ts` `sourceCardFor`）。只是主機名的標題（例如 `icsda.org.tw`）跟裸網址一樣不上首頁。Tab 先到貼文、再到來源連結，兩者都有 2px 外框。
- `home-mobile-compact`: 390 寬時工作列 padding 8px、行高 1.4（7 列合計 ≤ 420px），工作之外收成一列膠囊（只顯示標題，說明留給螢幕報讀器）。
- `home-job-dates`: 工作列與 /about/ 經歷的年份從 `lib/cv-data.ts` 算（`shortPeriod`），Yei Finance 顯示 `2026.01–08`，不會像現職。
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
- **Hero lines.** 1280×900 與 390×844 各亮暗一次：`.hero .brief` 不存在、hero 文字沒有 US$22.5M；兩個 `.hero p.stmt` 可見、字級介於內文與 h1 之間；4 個 `.chip` 字級對所在行是 0.8、中線跟暫時插在它前或後、落在同一行的一個中文字差 ≤ 4px（手機上有的小標籤自己折到下一行，所以不跟 `.lead` 比；量的是字框中線，比基線差大，QA 實測基線差 0.7px）；`scrollWidth ≤ innerWidth`、hero 底到 `.split` 間距不為負。另跑首訪（`skipIntro: false`）等 `[data-terminal-intro]` 出現再 detach 後檢查同一組，以及 `emulateMedia({ reducedMotion: "reduce" })` 首訪：沒有 intro 節點、兩行直接可見。
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/home-page.mjs`. It writes 6 PASS lines per scheme into `home-page-light/` and `home-page-dark/`, with `01-home-*` and `02-hero-*` captures, then 1 PASS each into `home-hero-lines-{desktop,mobile}-{light,dark}/` (`01-home-*`, `02-hero-*`), `home-hero-lines-intro/` (`01-home-after-intro`) and `home-hero-lines-reduced/` (`01-home-reduced`). Last, `home-status-{desktop,mobile}-{light,dark}/` (1440 and 390 wide): the 現況 line inside the hero (text, Calendly link, no band, hero left-aligned, no horizontal scroll) and the Yei `2026.01–08` date, plus on mobile the compact 工作 rows and the 工作之外 chip row (`01-status-*`, `02-split-*`).

- **Post source links.** `home-posts-source-{zh-1280,zh-390,en-1280}/`（各 2 PASS）：3 則貼文的第一個連結都是 `t.me/pdzeng_talk/<id>`、每則最多再一個 `a.src` 且 href 不同、高度 ≥ 44、`a a` 為 0、至少一則有來源連結；Tab 從貼文到來源連結、兩者 `solid 2px`；點貼文開 Telegram（`t.me` 以 route stub 回應）。Captures `01-posts`, `02-focus-source`.
- **Cases, posts and 合作方式.** `home-cases/`（4 PASS）：section 標題是 `01 案例, 02 工作, 03 工作之外, 04 寫作`；點 Yei 卡片落在 `/about/#yei-ops-with-ai` 且案例在視窗內；隨口說 3 則標題都 ≥ 8 字且不是網址；點 hero 的 `合作方式 →` 到 `/work-with-me/`。Captures `01-cases`, `02-about-yei`.

## Gotchas

- 不要讓分析請求真的送出：本機實例的瀏覽會進正式 GA4／Cloudflare 報表。journey 一律 stub。
- `out/` 的 HTML 裡 gtag 網址出現兩次：Next 的 `<link rel="preload">` 和 RSC payload 裡的 `<Script>` 元素各一，實際只載入一次；`tests/seo-structured-data.test.js` 依此計數。
- 截圖是 RGB PNG（color type 2），解碼時 bpp 取 3。
