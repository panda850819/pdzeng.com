# 合作方式頁、首頁案例區、現況更新

- 起因：對照 jsnrynlds.com 的「How I work」，pdzeng.com 把「我是誰」講得完整，卻沒講「找我合作會怎樣」；首頁現況還寫「2026 年 9 月起開放」，已經過期。
- 新頁 `/work-with-me/`（合作方式）與 `/en/work-with-me/`：6 題 FAQ 用原生 `<details name="faq">`，同時只開一題；每題一到兩段；頁尾連 Calendly 與更新日期。文字在 `lib/work-with-me-data.ts`。header、footer 都加入口；加進 `TRANSLATED`（語言切換、sitemap）與 `llms.txt`。
- 首頁：現況改成「目前開放：…」，下一行加「合作方式 →」與「更新於 2026-12-15」；新增「01 案例」兩張卡（資料來自 `content/work/`，數字在 `caseResultBySlug`），連到 `/about/#<slug>`，其他 section 順延為 02–04；隨口說只放標題至少 8 字、且不是裸網址的最新 3 則。
- /about/：開頭改成「我是 Panda。」；兩則案例的長段落拆成兩段（中英文 `content/work/`）。
- `/work-with-me/` 不在 Worker 舊 `/work` 轉址範圍，`tests/site-worker.test.js` 加一條守著；`tests/seo-canonical.test.js` 改成只擋 `/work` 與 `/work/…`。
- 不碰：Worker 轉址邏輯、部署設定、文章同步、`lib/cv-data.ts`、JSON-LD 的 `alternateName`。
