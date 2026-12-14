# /work/ 案例搬進 /about/，舊網址改 301

## 做了什麼

- /about/ 在「一路做營運」散文與經歷欄之後、關鍵數據之前，新增「案例」區塊（`id="cases"`）。兩段案例各有錨點 `#tonx-ops-from-zero`、`#yei-ops-with-ai`，內容是 `content/work/*.md` 的標題、summary、公司・職稱・期間、全部本文小節與對外連結（tonx.ai、kton.io、yei.finance），由 velite 的 Work collection 渲染（`lib/content.ts` 的 `aboutCases`），不另存文字。本文的 `##` 在頁面裡降成 h4，標題層級是 案例 h2 → 案例標題 h3 → 小節 h4。
- 樣式沿用 about-prose 的字級與顏色，用間距與字級分段，沒有邊框、卡片或彩色線。錨點加 `scroll-margin-top: 6.5rem`，跳進來時標題不會被 76px 的固定 header 蓋住。
- Worker：`/work`、`/work/` 301 → `https://pdzeng.com/about/#cases`；`/work/tonx-ops-from-zero`、`/work/yei-ops-with-ai`（有無結尾斜線）301 → 對應錨點；其他 `/work/<x>` 301 → `#cases`。原本的 302 → /about/ 拿掉。案例 slug 清單 `WORK_CASE_SLUGS` 有測試鎖住要等於 `content/work/` 的檔名。
- llms.txt 產生器（`lib/llms.ts`）：開頭說明改成案例是 About 頁的段落（`/about/#cases`），Key pages 多 TONX 與 Yei 兩個錨點網址。
- /about/ 的 Person JSON-LD 加 `subjectOf`，列兩段案例（名稱、摘要、錨點網址、公司）；首頁的 Person 不變。
- 測試：site worker 的 301 與 Location、slug 清單對齊；/about/ 的錨點、順序、每段本文逐行都在；llms.txt 的錨點與不再說案例在獨立頁；sitemap 沒有 /work。
- verify-pdzeng：legacy-redirects 的 feature 與 journey 改成 301 加 fragment；新增 about-cases feature 與 journey。

## 為什麼

Panda 2026-12-14 選 B：/work/ 維持關閉，案例內容回到 /about/，舊網址永久指到對應段落，不再是暫停的 302。

## 不碰

`content/work/*.md` 內容、`content/writing*`、analytics、其他頁面與樣式、header／footer 導覽（不加 /work/）、`velite.config.ts`、`wrangler.jsonc`、blog-redirect Worker、workflows、部署、密鑰。
