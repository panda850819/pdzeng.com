# 沒 build 出來的 /writing/<slug> 改 301

## 做了什麼

- Worker（`workers/site/index.js`）先照舊問 ASSETS；ASSETS 回 404 且路徑是 `/writing/<slug>`（有無結尾斜線、百分比編碼的 CJK 都算）時，改回 301。目標由 `workers/redirects.js` 的 `unbuiltWritingTarget` 決定：`docs/redirect-map.json` 有 `/blog/<slug>`（或 `/notes/<slug>`）就用那個值，否則 `https://pdzeng.com/substack/`。
- substack-originals 的 4 篇照舊在問 ASSETS 前就 301；`/writing/`、build 出來的文章、`/writing/<a>/<b>`、其他 404 原樣回。
- 測試：`tests/site-worker.test.js` 加 ASCII／CJK、有無斜線、編碼、redirect-map 特定目標、現存文章、`/writing/`、`/nope/` 的情境。
- verify-pdzeng：legacy-redirects 新增 `redir-unbuilt-writing`，journey 逐一檢查 62 個 `draft: true` slug 的兩種寫法。

## 為什麼

7 月從 apps/blog 搬來的 62 篇在 `content/writing/` 標 `draft: true`，沒 build，live 回 404。用 ASSETS 的 404 當判斷，不維護 slug 清單：之後草稿上架就自動不轉，新增草稿也自動會轉。

## 不碰

`content/`、`wrangler.jsonc`、`.github/workflows/`、`workers/blog-redirect/`、頁面呈現、部署、密鑰。
