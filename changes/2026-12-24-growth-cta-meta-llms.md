# 訂閱連結、寫作頁標題與 llms.txt 的 Now

- 訂閱連結：`SUBSTACK_SUBSCRIBE` 移到 `lib/site-links.ts`，`/substack/`、`/en/substack/`、footer、文章頁都用它。`/substack/` 的「到 Substack 訂閱」改連訂閱頁（原本連 Substack 首頁）。`tests/e2e-cta-links.test.js` 檢查輸出的每一頁。
- `/writing/`、`/substack/` 與英文版：`<title>` 和描述改寫成讀者會看到什麼。頁面上的標題與文案不變。
- `/llms.txt` 的 Now 一行由 `AVAILABILITY` 和 `nowByLocale` 產生。
- 不碰：追蹤碼、版面、canonical、hreflang、sitemap、Worker、部署設定。
