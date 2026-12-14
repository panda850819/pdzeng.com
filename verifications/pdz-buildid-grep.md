# pdz：BUILD_ID 以 - 開頭時 launch／doctor 仍判對（#104）

## What was verified ／ 驗證項目
`pdz` 用固定字串比對 BUILD_ID：`-` 開頭的 ID 比對成功、一般 ID 成功、頁面沒有的 ID 失敗。單元測試直接測 `serves_build`；實跑用 verify-pdzeng 起本機 wrangler dev，一般 ID 與改寫成 `-` 開頭的 ID 各跑一次 launch／doctor／stop，並用 origin/main 的 pdz 對照修正前。

## Command ／ 指令
- `bun run build`、`bun run typecheck`、`bun test`、`bun scripts/check-comments.ts --diff origin/main`
- `bun test tests/verify-pdz.test.js`
- `P=.claude/skills/verify-pdzeng/scripts/pdz; $P launch --no-build; $P doctor; $P stop`（一般 ID）
- 把 `out/` 與 `.next/BUILD_ID` 的 ID 改成 `-rfJV5Q3v7WFytBu0kkA8`（含 `out/_next/static/<id>/` 目錄），先用 origin/main 的 pdz `launch --no-build`，再用修正後的 pdz `launch --no-build; doctor; stop`；結束後重新 `bun run build`。
- `/usr/bin/grep -q "-abc123"` 與 `/usr/bin/grep -qF -- "-abc123"` 對照。

## Result ／ 結果
- build exit 0；typecheck exit 0；`bun test` 392 pass、0 fail、19 files；check-comments PASS。
- `tests/verify-pdz.test.js` 6 pass：`-abc123` 比對成功、純 `grep -q` 對 `-abc123` 失敗、一般 ID 成功、`-zzz999`／`Nope_000` exit 1、`Xyz.789` 不被當正規式。
- 一般 ID `yrfJV5Q3v7WFytBu0kkA8`：launch ready，doctor 6 行 `ok`，stop 正常。
- `-` 開頭 ID，修正前（origin/main pdz）：`pdz: not ready after 60s`，launch exit 1。
- `-` 開頭 ID，修正後：`ready RUN_ID=20261214-144333-6853`，doctor 6 行 `ok`（含 `ok   home serves build -rfJV5Q3v7WFytBu0kkA8`），stop 正常。
- `/usr/bin/grep -q -abc123` exit 2（印 usage）；`grep -qF -- -abc123` exit 0。
- log：`~/pangpang/results/pdzeng-pdz-buildid/`（pdz-live.log、pdz-dash-before.log、pdz-dash-after.log、test.log）。

## When ／ 時間或 commit
2026-12-14 14:45 Asia/Taipei，base 6194e3e
