# x-handle 防回歸測試只掃自己的檔案

- 起因：文章同步 commit 6a4fc5d 從 X 抓回兩則別人推文的原文（`content/writing-sources.json`），內文提到舊帳號。這是第三方原文不該改，但 `tests/x-handle.test.js` 掃整個 repo，main 的 CI tests job 因此變紅，之後每次同步都會紅。
- 掃描範圍：所有追蹤檔案，只排除同步進來的第三方內容 `content/writing-sources.json` 與 `content/writing/`。`app/`、`components/`、`lib/`、`scripts/`、`public/`、`README.md`、`docs/`、`changes/`、`verifications/` 都照掃；紀錄檔目前沒有舊帳號字串，不需要排除。
- 必掃清單：`scripts/sync-writing.ts`、`lib/site-links.ts`、`app/layout.tsx`、`app/`、`components/`、`public/llms.txt`、`README.md`、`scripts/` 寫成 `ownedSurfaces`，測試斷言每一項都有追蹤檔案且不落在排除範圍內。
- 新增斷言：讀 `scripts/sync-writing.ts` 原始碼，`X_HANDLE` 必須是 `pdzeng`；`x.com/` 與 `twitter.com/` 後接舊帳號的 URL（不分大小寫）另外檢查。
- 不碰：`scripts/sync-writing.ts` 與 X 抓取邏輯、deploy.yml、sync-github.yml、merge-gate、`content/` 資料、部署。只改 `tests/x-handle.test.js`。
