# /writing/ 瘦身、拿掉 motion、刪 meta-refresh 頁

## 做了什麼

- `/writing/` 只把首屏 24 則交給 `components/writing-list.tsx`（`lib/writing-feed-pages.ts` 分頁、只留卡片用得到的欄位）；其餘由 `app/writing/items/[page]/route.ts` 在 build 時輸出成 `out/writing/items/<n>.json`（每檔 24 則），「載入更早的短貼」一次抓一檔。HTML gzip 從 374KB 降到 36KB。
- `app/template.tsx` 的進場改用 `app/globals.css` 的 `.page-enter` keyframe（12px、0.4s、同一條 cubic-bezier），`prefers-reduced-motion: reduce` 時不動；移除 `motion` 套件，每頁初始 JS 少約 39KB gzip。
- 刪 `app/writing/[slug]/`、`bySlug`、`blogPostingJsonLd`：舊文全部是 draft 或已搬到 Substack，這條路由只剩 meta-refresh 頁；Substack 原文的舊網址只由 site Worker 回 301。
- 測試：`tests/seo-canonical.test.js` 加頁重預算（`/writing/` HTML ≤ 40KB gzip、每頁初始 JS ≤ 260KB gzip、不得含 motion）；`tests/e2e-writing.test.js` 改驗沒有 build 出 moved 頁、Worker 有無斜線都 301，並在有舊文變成可發布時失敗。
- verify-pdzeng：writing-feed journey 驗 `/writing/items/1.json` 與新增項目的連結；site-navigation 加 `page-enter`（含 reduced-motion）；legacy-redirects 改寫 moved essay 的說明、有無斜線都驗。

## 為什麼

live `/writing/` 有 946KB（gzip 372KB），其中 793KB 是把約 970 則短貼全部序列化給 client；`motion` 只做一個 12px 進場卻每頁多一個 39KB gzip chunk；meta-refresh 頁被 Google 判成重複網頁，而 Worker 早就先回 301。

## 不碰

`content/`、`lib/` 的資料同步、`workers/`、`wrangler.jsonc`、`.github/workflows/`、gsap／lenis 動畫、文案與設計、部署、密鑰。

## 之後要注意

把任何舊文的 `draft: true` 拿掉之前，要先補回文章路由；`tests/e2e-writing.test.js` 會擋。
