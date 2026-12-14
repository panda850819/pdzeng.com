# writing-legacy-redirect — 沒 build 出來的 /writing/<slug> 改 301

## What was verified ／ 驗證項目
Worker 在 ASSETS 回 404 時把 `/writing/<slug>`（有無斜線、CJK 百分比編碼）301 到 redirect-map 的 `/blog/<slug>`／`/notes/<slug>` 目標或 `https://pdzeng.com/substack/`；substack-originals、`/writing/`、更深路徑、`/nope/` 行為不變。用 verify-pdzeng 起本機 wrangler dev（跟正式站同形狀），跑 `journeys/legacy-redirects.mjs` 與 `pdz http`。

## Command ／ 指令
- `bun run build`、`bun run typecheck`、`bun test`、`bun scripts/check-comments.ts --diff origin/main`
- `P=.claude/skills/verify-pdzeng/scripts/pdz; $P launch; $P doctor; $P journey .claude/skills/verify-pdzeng/journeys/legacy-redirects.mjs; $P http <path>; $P stop`

## Result ／ 結果
- build exit 0；typecheck exit 0；`bun test` 386 pass、0 fail、18 files；check-comments PASS。
- 去掉 worker 改動只留新測試：site-worker 68 pass、20 fail（新情境確實鎖住行為）。
- doctor 6 行 `ok`；journey 25 行全 PASS，console-errors.txt 為空。關鍵行：
  - `PASS 13 unbuilt writing /writing/初探區塊鏈 :: {"status":301,"location":"https://pdzeng.com/substack/"}`
  - `PASS 15 every draft slug at /writing/<slug> and /writing/<slug>/ (62) :: {"checked":124}`
  - `PASS 16 /writing/ stays 200 and /writing/<a>/<b> stays 404 :: {"index":200,"deep":404}`
  - `PASS 09 moved essay /writing/2025-year-in-review :: {"status":301,"location":"https://pdzeng.substack.com/p/2025"}`
- `pdz http`：`/writing/marathon/ 301 https://pdzeng.com/substack/`、`/writing/ai-scaffolding-thinking 301 https://pdzeng.com/substack/`、`/writing/ 200`、`/nope/ 404`。
- 證據：`.verify/evidence/20261214-134635-82898/legacy-redirects/`（steps.log、http.txt、404.png）；副本 `~/pangpang/results/pdzeng-writing-legacy/evidence/`。

## When ／ 時間或 commit
2026-12-14 13:47 Asia/Taipei，base 84b3354
