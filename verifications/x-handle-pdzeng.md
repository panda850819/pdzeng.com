# X 帳號改成 pdzeng 驗證

## What was verified ／ 驗證項目
- 追蹤檔案中不分大小寫已無舊帳號字串（`git grep -i` 0 筆）。
- `X_HANDLE` 改成 `pdzeng` 後，xbird 指令參數、作者過濾、貼文 URL 的測試期望值同步更新並通過。
- `mergeArchive` 以 tweet id 去重：舊 URL 條目與新 URL 的同 id 條目合併後只剩一筆，再跑一次結果不變。
- 防回歸測試在 README 臨時加入舊帳號時會 fail，還原後 pass。
- `content/writing-sources.json` 仍是合法 JSON，X 條目 137 筆、id 不重複。
- build 產出的 out/ 內無舊帳號，首頁與 /writing 含 `x.com/pdzeng`。

## Command ／ 指令
- `git grep -i -c 'panda''zeng1'`
- `bun install --frozen-lockfile && bunx velite && bun run typecheck && bun run build && bun test`
- `bun scripts/check-comments.ts --diff origin/main`；`bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main`
- `grep -ril 'panda''zeng1' out .velite | wc -l`

## Result ／ 結果
- `git grep` exit 1、無輸出。
- typecheck、build 通過；bun test 311 pass、0 fail（18 檔）。
- check-comments 兩項 PASS (0 problems)。
- out/ 舊帳號 0 檔。

## When ／ 時間或 commit
- 2026-12-10 Asia/Taipei，commit 841cdec6bcbf7b919041dfbc2602dcb09c151719。
