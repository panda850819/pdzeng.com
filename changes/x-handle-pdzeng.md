# X 帳號 pandazeng1 改成 pdzeng

- Panda 2026-12-10 把 X 帳號從 @PandaZeng1 改成 @pdzeng，站上所有舊帳號引用一併更新。
- 網站：JSON-LD sameAs、首頁社群連結、/writing 的 X 連結與顯示文字、llms.txt、README 全改成 `https://x.com/pdzeng`／`@pdzeng`。
- 同步腳本：`X_HANDLE` 改成 `pdzeng`。舊帳號下 xbird `user-tweets` 抓不到，作者過濾也會把新帳號貼文全部濾掉。
- 冪等：`mergeArchive` 以 tweet id 去重，URL 換帳號不會產生重複條目；匯出後加測試鎖住。
- 資料：`content/writing-sources.json` 的貼文 URL、預覽標題與 `X · @` 站名改成新帳號（X 以 id 解析，連結仍有效）；`content/writing/*.md` 文末的 Twitter 社群連結改成 `https://x.com/pdzeng`。
- 防回歸：`tests/x-handle.test.js` 以 `git grep` 斷言追蹤檔案不再出現舊帳號。
- 不碰：deploy.yml、sync-github.yml、merge-gate、部署；文章內文其他字；LinkedIn／Telegram／Substack 連結；不重跑 xbird 同步。
