# Verification: drop-pipeline-scripts

## What was verified ／ 驗證項目
刪掉 `.pipeline/` 與其引用後，型別、建置、全部測試、CI 的 `bash -n` 迴圈、check-comments 都通過；repo 裡除歷史紀錄外沒有 `.pipeline` 引用。

## Command ／ 指令
```bash
bun install --frozen-lockfile && bunx velite
bun run typecheck
bun run build
bun test
bash -c 'shopt -s nullglob; for f in scripts/*.sh scripts/ci/*.sh; do bash -n "$f" || exit 1; echo "ok $f"; done'
bun scripts/check-comments.ts --diff origin/main
git grep -n "\.pipeline\|NO_TESTS" -- ':!changes' ':!verifications'
```

## Result ／ 結果
```
tsc --noEmit → exit 0
bun run build → exit 0
bun test → Ran 311 tests across 17 files, 0 fail
ok scripts/ci/check-verification-record.sh / ok scripts/ci/check-verification-record.test.sh
check-comments: PASS (0 problems)
git grep → 無結果
```

## When ／ 時間或 commit
2026-12-09 22:40 Asia/Taipei
