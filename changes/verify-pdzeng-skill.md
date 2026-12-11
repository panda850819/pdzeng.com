# verify-pdzeng 驗證 skill

## 做了什麼

- 新增 `.claude/skills/verify-pdzeng/`。`scripts/pdz` 用來在本機起一個跟正式站同形狀的實例：複製一份 `out/`，讓 `workers/site/index.js` 跑在 `wrangler dev`，每次用獨立 port。它也負責 doctor 檢查、用 headless Chrome（`playwright-core` 搭配系統 Chrome）跑 journey、查 HTTP 轉址，以及只關自己啟動的行程樹。
- 新增 `features/` 五份功能地圖，每份都有已實跑的 `journeys/<feature>.mjs`：主題切換、導覽列與手機選單、隨口說列表、工具頁、舊網址轉址（含暫停的 `/work` 302 與 404 頁）。
- `.gitignore` 加 `.verify/`，放實例快照與驗證證據。

## 為什麼

`verifications/<pr>.md` 需要實際跑過的證據。之前沒有固定的方式在瀏覽器裡驗證正式形狀的網站，而 `bun run dev` 沒有 Worker，驗不到轉址和尾斜線 308。

## 不碰

網站程式、內容、部署、CI workflow。
