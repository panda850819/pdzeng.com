# Verification: 部署關卡（程式要核准、純內容自動）

## What was verified ／ 驗證項目
`scripts/ci/deploy-scope.sh` 的判斷：從上次成功部署到這次 head，全在 `content/` 才回 `env=content`，其他一律 `env=production`。fixture 測試涵蓋 15 個情境，包含純內容、混合、改名進 `content/`、沒有成功部署、API 錯、diverged／behind、缺檔案清單、300 檔截斷、無法解析的 JSON。另外做兩個變異檢查，確認測試抓得到退化：拿掉 `previous_filename` 檢查、放行 `diverged`。也對真 GitHub API 唯讀跑了腳本，`deploy.yml`／`ci.yml` 過 actionlint，兩支新腳本過 shellcheck。沒有觸發部署。

## Command ／ 指令
```bash
bash -n scripts/ci/deploy-scope.sh scripts/ci/deploy-scope.test.sh
bash scripts/ci/deploy-scope.test.sh
bash scripts/ci/check-verification-record.test.sh
shellcheck scripts/ci/deploy-scope.sh scripts/ci/deploy-scope.test.sh
actionlint .github/workflows/deploy.yml .github/workflows/ci.yml
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
GITHUB_REPOSITORY=panda850819/pdzeng.com HEAD_SHA=<sha> bash scripts/ci/deploy-scope.sh   # 真 API，唯讀
bash scripts/ci/check-verification-record.sh --base origin/main
```

## Result ／ 結果
```
deploy-scope.test.sh: 15 passed, 0 failed
mutation: 拿掉 previous_filename → FAIL code renamed into content/ (14 passed, 1 failed)
mutation: 放行 diverged → FAIL diverged from the last deploy (14 passed, 1 failed)
shellcheck（兩支新腳本）: 無輸出；actionlint: exit 0
check-comments --diff / --baseline: PASS (0 problems)

真 API（上次成功部署 2222fec）
head=origin/main 2222fec → env=content（identical，0 個檔案）
head=本分支 a416cd2 → env=production（.github/workflows/ci.yml changed）
head=origin/main~3 de33f7c → env=production（compare is 'behind'）
基準換成 #67 合併前的 10002c1，head=origin/main（中間是一串內容同步）
  → env=production（assets/fonts/NotoSansTC-og-subset.ttf changed）
基準換成 origin/main~3，head=origin/main → env=content（1 個檔案，全在 content/）
```

## When ／ 時間或 commit
2026-12-09 19:17 Asia/Taipei（a416cd2）
