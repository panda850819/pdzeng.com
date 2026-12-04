# Verification: Person／Article JSON-LD、llms.txt 現況、過期工商文草稿護欄

## What was verified ／ 驗證項目
- 首頁與 /about/ 輸出一個 `Person` JSON-LD，`@id` 為 `https://pdzeng.com/#person`，alternateName 只有 Panda Tseng、WEI-CHIEH TSENG，sameAs 五個站內既有連結。
- /work/* 每頁一個 `Article`，author 指向同一個 Person `@id`。
- `BlogPosting` 由 `lib/json-ld.ts` 產生，author 指向 Person `@id`。目前沒有任何已上線的站內長文頁（4 篇非草稿都轉到 Substack），所以 out/ 裡 BlogPosting 數為 0，改由 helper 單元測試驗證。
- out/llms.txt 與 public/llms.txt 相同，有必要區段、全部 Substack 文章網址與關鍵頁，且不含舊主題字。
- 9 篇 tags 含 matrixport（或內文含 BitGin）的文章都是 `draft: true`；把其中一篇改成 `draft: false` 時測試失敗並提示加過期橫幅＋noindex。
- 選測規則：`content/**/*.md` 不再被當成純文件跳過，改動會選到 `tests/seo-structured-data.test.js` 並觸發 build。

## Command ／ 指令
```bash
bun install --frozen-lockfile
bunx velite
bun run typecheck
bun run build
bun test
bun test tests/seo-structured-data.test.js   # 先把 content/writing/matrixport-趨勢智盈.md 暫改 draft: false，跑完 git checkout 還原
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
bun scripts/select-tests.ts --base origin/main
```

## Result ／ 結果
```
typecheck: exit 0；build: exit 0（/work/tonx-ops-from-zero、/work/yei-ops-with-ai 已預渲染）
bun test: 276 pass, 0 fail（15 files）
seo-structured-data.test.js: 22 pass；暫改 draft: false 時 21 pass, 1 fail：
  error: matrixport-趨勢智盈.md 是過期工商文（matrixport／BitGin），改成上線前必須先加過期橫幅＋noindex，並同步更新這個測試。
check-comments --diff: PASS (0 problems)；--baseline: PASS (0 problems)
select-tests: 改動檔 → 含 tests/seo-structured-data.test.js
out/index.html: WebSite, Person
out/about/index.html: WebSite, Person
out/work/tonx-ops-from-zero/index.html: WebSite, Article
out/writing/harness-2026-04/index.html: WebSite（轉 Substack 的頁，無 BlogPosting）
```
Google Rich Results 線上驗證：UNVERIFIED（本機沒有線上驗證器；只驗了 JSON 可解析與必填欄位）。

## When ／ 時間或 commit
2026-12-04 Asia/Taipei，base 63f26920e25832ab89cb90a1b3b58cde6924c730
