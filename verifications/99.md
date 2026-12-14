# /work/ 案例搬進 /about/、舊網址 301 驗證

## What was verified ／ 驗證項目
- Worker（wrangler dev 實例，verify-pdzeng）對 /work、/work/、兩個案例路徑有無結尾斜線、未知案例回 301，Location 帶 fragment；/workshop/ 不受影響。
- /about/ 有 `id="cases"`、`id="tonx-ops-from-zero"`、`id="yei-ops-with-ai"`，兩段案例本文逐行都在；錨點跳轉後標題在固定 header 下方；案例區塊沒有邊框；亮色、暗色都看過。
- /llms.txt 有兩個錨點網址、沒有「case studies … live here」；/sitemap.xml 沒有 /work。
- base（origin/main 1f10175）與 head 的 `out/` 比對：只有 about/index.html 與 llms.txt 不同；CSS 只多 about-case 相關選擇器。

## Command ／ 指令
```
bunx velite && bun run typecheck && bun run build && bun test
bun scripts/check-comments.ts --diff origin/main
P=.claude/skills/verify-pdzeng/scripts/pdz
$P launch --no-build && $P doctor
$P journey .claude/skills/verify-pdzeng/journeys/about-cases.mjs
$P journey .claude/skills/verify-pdzeng/journeys/legacy-redirects.mjs
curl -sI <URL>/work …（8 條路徑）
curl -s <URL>/about/ → 去標籤數字數；curl -s <URL>/llms.txt；curl -s <URL>/sitemap.xml
ego-browser：/about/ 1440×900、390×844，亮暗各一張整頁截圖（改前在 base 實例、改後在 head 實例）
$P stop
```

## Result ／ 結果
- typecheck、build exit 0；bun test 342 pass、0 fail；check-comments PASS。
- about-cases journey 7 PASS、0 FAIL，console-errors 空：
  - `PASS 01 open /about/#yei-ops-with-ai: the case title lands below the fixed header :: {"titleY":92,"scrollY":1911}`
  - `PASS 03 #tonx-ops-from-zero shows its whole case file :: {"lines":6,"chars":360}`
  - `PASS 04 #yei-ops-with-ai shows its whole case file :: {"lines":7,"chars":374}`
  - `PASS 06 no borders anywhere in the section (dark) :: {"bordered":0}`
- legacy-redirects journey 19 PASS、0 FAIL：
  - `PASS 11 work case /work :: {"status":301,"location":"https://pdzeng.com/about/#cases"}`
  - `PASS 14 work case /work/tonx-ops-from-zero/ :: {"status":301,"location":"https://pdzeng.com/about/#tonx-ops-from-zero"}`
  - `PASS 15 work case /work/yei-ops-with-ai :: {"status":301,"location":"https://pdzeng.com/about/#yei-ops-with-ai"}`
  - `PASS 17 work case /work/unknown-case/ :: {"status":301,"location":"https://pdzeng.com/about/#cases"}`
- curl -sI（workerd 原樣保留 fragment）：`/work` `/work/` → `301 Location: https://pdzeng.com/about/#cases`；`/work/tonx-ops-from-zero/`、`/work/tonx-ops-from-zero` → `#tonx-ops-from-zero`；`/work/yei-ops-with-ai`（有無斜線）→ `#yei-ops-with-ai`；`/workshop/` → 404。
- /about/ HTML：三個 id 各 1 次；TONX 檔 610 字元（含 frontmatter），本文 6 行全在，去標籤後案例段 360 個非空白字；Yei 檔 587 字元，本文 7 行全在，374 個非空白字。400M+、10 人擴展到 50 人、5 場以上、Finance Ops 都在。
- /llms.txt：`https://pdzeng.com/about/#cases`、`#tonx-ops-from-zero`、`#yei-ops-with-ai` 都在，沒有「case studies … live here」。/sitemap.xml 8 個 URL、/work 0 個。
- 截圖：1440 與 390、亮暗四張都沒有水平捲動（scrollWidth＝視窗寬）。
- 證據：`.verify/evidence/20261214-104834-84235/`（about-cases、legacy-redirects、http/）。

## When ／ 時間或 commit
2026-12-14 10:50 Asia/Taipei，code commit 0774307
