# CV 公司名變連結，公司官網統一一份

## 做了什麼

- 新增 `lib/companies.ts`：每家公司一筆，`names` 列出站上用到的每種寫法（例如「台灣區塊鏈大學聯盟」與「Taiwan Blockchain Academia」、「YuStar Limit」與「YuStar」），有官網的才有 `url`。`CompanyName` 型別由它導出，`lib/cv-data.ts` 的 Role 與 `lib/home-data.ts` 的 Job 都用它，寫錯或漏登記的公司名 typecheck 就擋下。
- `/cv/`、`/cv/en/`：公司名渲染成 `<a class="cv-co" target="_blank" rel="noreferrer">`，樣式與 about 的 `a.about-co` 共用（平時無底線，hover／focus 出現 1px 底線），版面不變；TONX 兩個職位的群組標題只連一次。CV 沒有 print CSS，不另加。
- 首頁（hero 小標籤、工作列表）與 /about/（經歷、開頭散文的 WalkinCat）改從 `companyUrl()` 取網址；`home-data.ts` 不再存 href。/uses/ 的走路貓連結也改從同一份取。
- 網址改變：Yei Finance `http://yei.finance/` → `https://www.yei.finance/`；WOO Network `https://woo.org/` → `https://woox.io/`；WalkinCat `instagram.com/walkincat2020` → `https://walkincat.org/`。新增 DEXON `https://dexon.org/`（CV）。發動科技 FDC、台灣區塊鏈大學聯盟、YuStar 維持純文字。
- 測試 `tests/company-links.test.js`：CV 中英、首頁、about 的每家公司連到同一網址或維持純文字；TONX 在 CV 只有一個連結；網址在 `app/ components/ lib/` 只出現在 `lib/companies.ts`。
- verify-pdzeng：cv-page、home-page、about-cases 的 journey 各加一步公司連結檢查；cv-page 加亮暗兩組截圖並攔下分析請求。

## 為什麼

Panda 2026-12-14 要 CV 的經驗補上連結，選「公司名變連結」；首頁與 about 的舊網址有的已失效（yei.finance apex 回 403）、有的已轉走。

## 不碰

CV 文案、`content/`（含 `content/work/*.md` 案例連結、`content/projects/walkincat.md`）、`workers/`、`wrangler.jsonc`、`.github/workflows/`、/writing/ 相關檔、部署、密鑰。
