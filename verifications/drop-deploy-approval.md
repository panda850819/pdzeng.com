# Verification: 拿掉部署核准分流，合併即部署

## What was verified ／ 驗證項目
`deploy.yml` 回到 #69 合併前的內容（`feeb8aa^`），沒有 `scope` job、`needs: scope`、`environment:`；`deploy-scope` 腳本、測試與 `ci.yml` 的測試 step 都拿掉，repo 裡除了兩份歷史紀錄與本 PR 的 changes 檔，沒有其他 `deploy-scope` 引用。`ci.yml` 剩下的 `bash -n`、verification-record 檢查器測試、actionlint、check-comments 都過。沒有觸發、核准或取消任何部署。

## Command ／ 指令
```bash
git diff feeb8aa^ HEAD -- .github/workflows/deploy.yml | wc -c
git grep -n deploy-scope -- . ':!changes/deploy-approval.md' ':!verifications/deploy-approval.md' ':!changes/drop-deploy-approval.md'
bash -c 'shopt -s nullglob; for f in .pipeline/*.sh scripts/*.sh scripts/ci/*.sh; do bash -n "$f" || exit 1; echo "ok $f"; done'
bash scripts/ci/check-verification-record.test.sh
actionlint .github/workflows/deploy.yml .github/workflows/ci.yml
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
bash scripts/ci/check-verification-record.sh --base origin/main
```

## Result ／ 結果
```
deploy.yml vs feeb8aa^: 0 bytes（完全相同）
git grep deploy-scope: 無結果（exit 1）
bash -n: ok .pipeline/deploy.sh、.pipeline/postdeploy-check.sh、scripts/ci/check-verification-record.sh、scripts/ci/check-verification-record.test.sh
check-verification-record.test.sh: 38 passed, 0 failed
actionlint: exit 0
check-comments --diff: PASS (0 problems)；--baseline: PASS (0 problems)
verification-record: PASS (verifications/drop-deploy-approval.md)
```

## When ／ 時間或 commit
2026-12-09 21:00 Asia/Taipei（6831cf5）
