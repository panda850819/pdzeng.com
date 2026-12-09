# 部署關卡：程式改動等 Panda 核准，純內容自動上線

## 做了什麼

- `scripts/ci/deploy-scope.sh`：找出 `deploy.yml` 在 `main` 上最後一次成功的 run，拿它的 `head_sha` 跟這次要部署的 commit 做 GitHub compare。compare 狀態是 `ahead` 或 `identical`、檔案清單完整（少於 API 上限 300 個）、每個改動路徑（含改名前的舊路徑）都在 `content/` 底下，才輸出 `env=content`；其他情況一律 `env=production`。
- `.github/workflows/deploy.yml`：新增 `scope` job（ubuntu-latest，`actions: read`、`contents: read`）跑上面的腳本；`deploy` job 加 `needs: scope` 與 `environment: ${{ needs.scope.outputs.env }}`。`production` 環境要 Panda 核准，`content` 環境不用。原本的 runs-on、concurrency、steps、paths-ignore 都不動。
- `scripts/ci/deploy-scope.test.sh`：用 PATH 上的假 `gh` 餵 fixture JSON，測 15 個情境；`ci.yml` 在 verification-record 檢查器測試旁邊跑它，`bash -n` 也涵蓋 `scripts/ci/*.sh`。
- `README.md` Deploy 段補一行說明。

## 為什麼

原本每次 push 到 `main` 都直接部署，沒有核准。Panda 決定程式改動要等核准，純內容（writing archive 同步一天約 12 次，只碰 `content/`）照舊自動上線。基準取「上一次成功部署」而不是這次 push 自己的 diff：程式 push 還沒核准就被下一個內容 push 取消時，新的 run 從上次成功部署算起仍看得到那段程式，會走 `production`，不會被內容 push 順便帶上線。判斷失敗（API 錯、找不到基準、分岔、清單可能被截斷）一律當成需要核准。

## 不碰

`.pipeline/`、GitHub environments 與 repo 設定、密鑰、`wrangler.jsonc`、Cloudflare 設定、部署 steps 本身。沒有手動觸發部署。
