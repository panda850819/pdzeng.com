# Verification: GA4、Cloudflare beacon、首頁對比、llms.txt 自動產生（#65）

## What was verified ／ 驗證項目
AC-3：暗色模式三個 logo 小標籤的描邊對小標籤底與頁面底 ≥ 3:1。AC-4：首頁亮暗兩模式所有文字 ≥ 4.5:1（Telegram 膠囊原 4.47:1）。AC-5：`out/llms.txt` 的 Substack 條數等於 `writing-sources.json`，由新到舊，其他段落與改前逐位元相同。AC-1／AC-7：正式 build 每個 HTML 恰好一個 gtag（`G-ZV83MTE5NJ`）與一個 Cloudflare beacon（token 正確），dev server 沒有；瀏覽器實際各請求一次，站內換頁不重載。AC-6：typecheck、build、test。改前改後 `out/` 比對差異只限分析標籤、兩處對比 CSS。

## Command ／ 指令
```bash
bun install --frozen-lockfile && bunx velite && bun run typecheck && bun run build && bun test
for f in $(cd out && find . -name '*.html'); do grep -o '\\"src\\":\\"https://www.googletagmanager.com/gtag/js?id=G-ZV83MTE5NJ\\"' out/$f | wc -l; done | sort | uniq -c
P=.claude/skills/verify-pdzeng/scripts/pdz; $P launch && $P doctor && $P journey .claude/skills/verify-pdzeng/journeys/home-page.mjs && $P stop
bunx next dev -p 4365; curl -s http://127.0.0.1:4365/{,about/,writing/} | grep -c 'googletagmanager\|cloudflareinsights'
python3 cmp.py out-base out   # 正規化 build id／chunk hash 後比對 121 個非 _next 檔
```

## Result ／ 結果
```
typecheck exit 0；build exit 0；bun test: 317 pass, 0 fail（18 files）
out/ 16 個 HTML：每頁 gtag <Script> 1、preload 1、config 1、唯一 ID G-ZV83MTE5NJ；beacon <Script> 1、preload 1、token 38e7151a…a274
dev /, /about/, /writing/: gtag=0 beacon=0
light PASS 02 :: nodes 93, lowest 5.14, telegram 6.58
dark  PASS 02 :: nodes 93, lowest 5.5, telegram 6.3
dark  PASS 03 :: TONX ringVsChip 8.46 ringVsPage 14.65；Yei 8.08／14；WOO 8.46／14.65
PASS 04 :: gtag 1 個、beacon 1 個、dataLayer [js, config]、請求各 1（stub，未送出）
PASS 05 :: 點「關於」到 /about/ 後 script 仍 2 個、請求數不變；console-errors.txt 空
out/ 比對：HTML 去掉 script 與兩個分析 preload 後相同；42 個 RSC 檔只多一個 <body> 子節點引用；llms.txt 逐位元相同；CSS 只多 --mark-ring、.chip img.mark 描邊、.posts em color
證據：.verify/evidence/20261214-084958-63451/home-page-{light,dark}/
```

## When ／ 時間或 commit
2026-12-14 17:00 Asia/Taipei
