# writing-sync 的 X 失敗不再擋整輪驗證

## What was verified ／ 驗證項目
- 單元測試：沒帶 `--require-x` 時，xbird 非 0（只有 stderr／`ok:false` envelope／無輸出）、`ok:false`、JSON 壞掉、沒有 tweets 陣列、spawn 丟例外、過濾後 0 筆，都回傳 previous 且只警告一次；警告只帶 stderr 第一行（上限 200 字元），第二行的假 cookie 不會出現；`--require-x` 仍丟錯，過濾後 0 筆時 `mergeArchive` 拒絕覆蓋；成功時回傳新資料、不警告。
- 端到端：假 xbird（exit 1、stderr 一行 429）放在 PATH 前端跑 `sync-writing.ts`，走真的 Substack／Telegram 網路：出現 WARN 行、總結行 X 為 `(preserved)` 且筆數與跑之前相同（158）、exit 0；同一假 xbird 加 `--require-x` exit 1。
- 端到端：假 xbird 回 `{"ok":true,"data":[]}`：X `(preserved)` 158 筆、exit 0；加 `--require-x` 時 `X returned no entries; refusing to replace the archive`、exit 1。
- `publish-writing.ts --dry-run` 搭配失敗的假 xbird：流程通過、exit 0，快照還原。
- 每次實跑前把 `content/writing-sources.json` 備份到 `/tmp`，跑完用 `cp` 還原，`cmp` 相同，`git status` 只剩本次改的檔案。

## Command ／ 指令
- `bun install --frozen-lockfile && bunx velite && bun run typecheck && bun run build && bun test`
- `PATH=<fake-fail>:$PATH bun scripts/sync-writing.ts`；同上加 `--require-x`
- `PATH=<fake-empty>:$PATH bun scripts/sync-writing.ts`；同上加 `--require-x`
- `PATH=<fake-fail>:$PATH bun scripts/publish-writing.ts --dry-run`
- `bun scripts/check-comments.ts --diff origin/main`

## Result ／ 結果
- `bun test`：330 pass、0 fail（18 檔）；`tests/sync-writing.test.js` 23 pass。typecheck 通過。
- `WARN: X sync failed (xbird exited 1: HTTP 429 Too Many Requests (fake xbird for e2e)); keeping 158 previously synced X posts (newest 2026-12-14T00:58:23.000Z)`
- `synced 10 Substack posts, 825 Telegram posts, 158 X posts (preserved)`，exit=0；`--require-x`：`error: xbird exited 1: HTTP 429 ...`，exit=1。
- 空陣列：`WARN: X sync failed (xbird returned no posts after filtering); keeping 158 ...`、`(preserved)`、exit=0；`--require-x` exit=1。
- dry run：`dry run passed; snapshot was already current`，exit=0。
- check-comments：PASS (0 problems)。

## When ／ 時間或 commit
- 2026-12-14 09:27 Asia/Taipei，基底 commit dc481d2b01dedc57e5d554c1b0bcd4af21e7b5a0，Bun 1.4.2。
