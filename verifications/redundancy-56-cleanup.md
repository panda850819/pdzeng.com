# redundancy-56-cleanup

## What was verified ／ 驗證項目
#56 冗餘清理後網站行為不變：typecheck、全部測試、build 通過；改前（origin/main e60466f）與改後各 build 一次，`out/` 的 16 個 HTML 在正規化 build id 與 `_next/static` 檔名 hash 之後逐字相同；`scripts/select-tests.ts` 新舊版本對 14 組 changed-files 輸入選出的測試與理由完全相同。

## Command ／ 指令
```
bun install --frozen-lockfile && bun run typecheck && bun test && bun run build
diff -r <norm(out-before)> <norm(out-after)>   # norm: sed 把 build id 換成 BUILDID、static/{chunks,css,media}/<hash> 換成 HASH
bun cmp-select.ts   # import 舊版與新版 select()，對同一 root 跑 14 組輸入比 JSON
```

## Result ／ 結果
```
313 pass / 0 fail, Ran 313 tests across 18 files.  build exit 0
HTML 檔案清單相同（16 個）；未正規化 16/16 有差，正規化後 diff -r 輸出 0 行
select-tests: 14/14 identical
```

## When ／ 時間或 commit
2026-12-14 08:17 Asia/Taipei，base e60466f
