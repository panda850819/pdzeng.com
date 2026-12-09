# /about 改版驗證

## What was verified ／ 驗證項目
Issue #74 的 AC-1 到 AC-6：副標、首段放大、桌機兩欄與手機單欄、數據由資料來源算出、獨立聯絡區、typecheck 與 build。另外檢查版面裡沒有卡片或框線元素、沒有斜體。

## Command ／ 指令
```
bun install --frozen-lockfile
bun run build
bun run typecheck
bun test
bun scripts/check-comments.ts --diff origin/main
python3 -m http.server 3174 --bind 127.0.0.1 -d out
ego-browser nodejs（1440×900 與 390×844，讀 computed style、截圖）
```

## Result ／ 結果
- build exit 0；typecheck 無錯誤；bun test 312 pass、0 fail（17 檔，含新的 e2e-about 6 條）；check-comments PASS。
- 1440：`.about-body` 兩欄（左 456px、右 216px），經歷在文字右側。390：單欄，兩塊都 342px。兩個寬度都沒有水平捲動。
- 首段 22.1px，內文 17px，比例 1.30。
- `.about-body`、`.about-section` 內帶框線、陰影或底色的元素：0 個。main 裡 font-style italic 的元素：0 個。
- 數據：短貼 947、長文 10、Web3 2018、TONX 10 → 50（與 writing-sources.json 和案例 summary 一致）。

## When ／ 時間或 commit
2026-12-09 21:55 Asia/Taipei
