# /about 鬆開間距與 header 工具入口驗證

## What was verified ／ 驗證項目
Issue #80 的 AC-1 到 AC-6。

## Command ／ 指令
```
bun install --frozen-lockfile
bun run build
bun run typecheck
bun test
bunx serve out -l tcp://127.0.0.1:3180
ego-browser nodejs（1440×900、1024×800、390×844，讀版面座標與 computed style、截圖）
```

## Result ／ 結果
- build exit 0；typecheck 無錯誤；bun test 312 pass、0 fail。
- 1440：標題底到內文 120px（原 40px）；文章欄 563px（原 663px）；文章右緣到經歷欄 173px（原 59px）；H1 36px。
- 1024：文章欄 447px，欄距 123px。390：單欄，H1 28px，無水平捲動。
- header 導覽：工作 隨口說 文章 工具 關於 履歷（桌機與手機選單皆有）。

## When ／ 時間或 commit
2026-12-09 Asia/Taipei
