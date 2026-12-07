# 職稱與搜尋摘要：跟首頁 hero 一致

## What was verified ／ 驗證項目
首頁的分頁標題、描述、og:title、og:image:alt、twitter:title、首頁和 /about/ 的 JSON-LD `jobTitle`，以及 `llms.txt` 的開頭摘要和 Role 行，都改成「用 AI 幫公司成長的 Operator」的說法，並從 build 出來的 `out/` 讀回確認。OG 字型子集照 `assets/fonts/README.md` 重新產生，上游檔案的 sha256 是 `864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f`，跟 README 記的前後綴一致；fonttools 4.55.3 裝在 repo 外的臨時 venv。我打開 `out/opengraph-image` 看過，每個字都有畫出來，沒有缺字方框。

## Command ／ 指令
```sh
bun run build
bun run typecheck
bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
grep -o '<title>[^<]*</title>' out/index.html
grep -o '"jobTitle":"[^"]*"' out/index.html out/about/index.html
sed -n '3p;10p' out/llms.txt
```

## Result ／ 結果
- build 成功；`tsc --noEmit` 沒有錯誤；`bun test`：306 pass、0 fail。
- check-comments 兩種模式都是 PASS (0 problems)。
- `<title>Panda Zeng｜用 AI 幫公司成長的 Operator</title>`；og:title 和 twitter:title 相同；og:image:alt 是 `Panda Zeng｜用 AI 幫公司成長的 Operator · pdzeng.com`。
- 首頁和 /about/ 的 `"jobTitle":"Operator"`。
- `out/llms.txt` 第 10 行：`- Role: Operator who uses AI to help companies grow (background: operations and HR)`。
- 字型子集從 22264 bytes（sha256 `7b3157ab…`）變成 22676 bytes（sha256 `0b032697…`）。

## When ／ 時間或 commit
af79f89356be73a1280581cd41f6ed1b41c61619，2026-12-07 22:51 Asia/Taipei
