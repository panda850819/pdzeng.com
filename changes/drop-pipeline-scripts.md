# 刪除 .pipeline/ 腳本

## 做了什麼

- 刪 `.pipeline/deploy.sh`、`.pipeline/postdeploy-check.sh`：只給已退役的 personal-infra dp-factory 呼叫（personal-infra#261），之後沒有任何東西執行它們。
- `.github/workflows/ci.yml` 的 `bash -n` 迴圈拿掉 `.pipeline/*.sh`。
- `scripts/select-tests.ts` 拿掉 `NO_TESTS`（只對 `.pipeline/*.sh`）與它的 `skipped` 說明；`tests/pipeline-scripts.test.js` 拿掉對應測試。

## 不碰

`.github/workflows/deploy.yml`、部署、密鑰、`content/`。
