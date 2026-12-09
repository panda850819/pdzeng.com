# /writing 與 /uses 拆掉卡片套卡片與多餘小字

## What was verified ／ 驗證項目
/uses 改成無框淺底方塊、中文區塊標題、內容不用點開就看得到；/writing 每則只剩日期一行小字、預覽不再框中框。用 ego-browser 在 1440 寬量線上站（前）與本機 build（後）的 `<main>`：可見描邊元素數、卡片套卡片數（有描邊或底色且有圓角的容器，其祖先也是這種容器）、字級小於 13px 的可見文字元素數。量測腳本在 `docs/qa/73-flatten/measure.js`。

## Command ／ 指令
```sh
bun install --frozen-lockfile
bun run build
bun run typecheck
bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
python3 -m http.server 3173 --bind 127.0.0.1 --directory out
ego-browser nodejs  # page.evaluate(measure.js)，1440×900；截圖 390×844
```

## Result ／ 結果
- build 成功；`tsc --noEmit` 無錯誤；`bun test`：306 pass、0 fail；check-comments 兩種模式 PASS (0 problems)。
- /uses：描邊 67 → 0、套疊 29 → 0、小於 13px 文字 29 → 0。
- /writing 列表：描邊 26 → 24（只剩每則之間的分隔線）、套疊 0 → 0、小於 13px 文字 67 → 24（只剩每則日期）。
- /writing 格狀：描邊 26 → 0、套疊 37 → 0、小於 13px 文字 67 → 24。
- 對照 guizang.ai/uses：描邊 0、套疊 0、小於 13px 文字 3。

## When ／ 時間或 commit
2026-12-09 21:56 Asia/Taipei
