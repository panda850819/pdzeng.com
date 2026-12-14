# 拆掉 verification-record CI 檢查

- 起因：`scripts/ci/check-verification-record.sh`（7bd2b88，2026-11-27）實作 panda-home 舊規則 A8（非文件 PR 附 `verifications/<PR>.md`）。A8 於 2026-12-11 撤銷，改為 A14：驗證證據只寫在 PR 本文「Live-run 證據」段。Panda 2026-12-14 決定拆掉這道檢查。
- 刪 `scripts/ci/check-verification-record.sh`、`scripts/ci/check-verification-record.test.sh`，以及 `.github/workflows/ci.yml` rules job 裡跑它們的兩個 step。
- `AGENTS.md`「驗證」與 `.claude/skills/verify-pdzeng/SKILL.md`：`steps.log` 關鍵行與證據路徑改寫進 PR 本文的「Live-run 證據」段。
- `verifications/` 既有紀錄留作歷史；`verifications/README.md` 開頭加一行說明 2026-12-14 起不再新增。
- 不碰：`app/`、`lib/`、`components/`、`content/`、`workers/`、`wrangler.jsonc`、`deploy.yml`、`ci.yml` 其他 step、既有 `verifications/*.md` 紀錄、repo 設定。
