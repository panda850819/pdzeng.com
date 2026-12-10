# x-handle 防回歸測試範圍驗證

## What was verified ／ 驗證項目
- 在含 6a4fc5d 的 main 上，x-handle 測試通過（同步內容裡的第三方原文不再讓它失敗）。
- `X_HANDLE` 暫改回舊帳號：`sync-writing X_HANDLE is "pdzeng"` 失敗（Expected "pdzeng"）。
- `lib/site-links.ts` 暫加 x.com 舊帳號 URL：舊帳號與 URL 兩項測試都失敗，列出 `lib/site-links.ts`。
- `content/writing-sources.json` 描述暫加舊帳號：測試仍 4 pass。
- 三次暫改都以 `git checkout --` 還原，之後 `git status` 只剩本次測試檔改動。

## Command ／ 指令
- `bun test tests/x-handle.test.js`
- `bun install --frozen-lockfile && bunx velite && bun run typecheck && bun run build && bun test`
- `bun scripts/check-comments.ts --diff origin/main`；`bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main`
- `bash scripts/ci/check-verification-record.sh --base origin/main`

## Result ／ 結果
- x-handle：4 pass、0 fail。
- typecheck、build 通過；bun test 314 pass、0 fail（18 檔）。
- 反向驗證 a、b 各 2 fail，c 4 pass。

## When ／ 時間或 commit
- 2026-12-10 11:26 Asia/Taipei，基底 commit 6a4fc5d872e15aaeb65b4d6a3144df40ed59dcaf。
