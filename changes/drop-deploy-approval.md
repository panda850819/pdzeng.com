# 拿掉部署核准分流，合併即部署

## 做了什麼

- `.github/workflows/deploy.yml`：拿掉 `scope` job、`needs: scope`、`environment:`，檔案回到 #69 合併前（`feeb8aa^`）的內容。push 到 `main` 就部署，不等 GitHub environment 核准。
- 刪掉 `scripts/ci/deploy-scope.sh`、`scripts/ci/deploy-scope.test.sh`，以及 `ci.yml` 跑這支測試的 step。`bash -n` 涵蓋 `scripts/ci/*.sh` 這行保留，它也檢查 verification-record 檢查器。
- 刪掉 README Deploy 段 #69 加的那一行。

## 為什麼

Panda 2026-12-09 決定：每個程式改動合併時已經要 Panda 親口說「合」，部署前在 GitHub environment 再核准一次是多一步，而且今天在網頁上核准靜默失敗了三次。改成每個改動只碰一次人：純內容同步（只動 `content/` 的直接 push）自動部署；程式 PR 由 personal-infra merge-gate 把關，Panda 說「合」才合併，合併後自動部署。

## 不碰

GitHub environments（`production`、`content`）與 repo 設定（合併後由 Panda 的 coordinator 刪）、`.pipeline/`、密鑰、`wrangler.jsonc`、部署 steps。`changes/deploy-approval.md`、`verifications/deploy-approval.md` 留著當歷史。沒有觸發、核准或取消任何部署。
