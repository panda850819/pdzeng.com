# 公開 CI 改跑 GitHub-hosted runner

- 起因：Panda 2026-12-14 決定公開 repo 的 CI 一律跑 GitHub-hosted（公開 repo 免費、不碰 Panda 的機器、lab 掛了不受影響），取代 2026-11-21 起「fork PR 跑 `ubuntu-latest`、其餘跑 lab `[self-hosted, lab, public-isolated]`」的分流。
- 改動：`ci.yml` 的 `build`、`deploy.yml` 的 `deploy`、`sync-github.yml` 的 `sync` 三個 job 的 `runs-on` 從分流運算式改成 `ubuntu-latest`；刪掉「lab 主機只有 Node 18」的註解。`setup-node` 22 與 `setup-bun` 照舊。job 名稱不變，ruleset 的必過檢查不受影響。
- 合併後：第一次 `main` push 的 Deploy run 就會在 GitHub-hosted 上部署到 Cloudflare；lab 的 `panda-lab-pub-pdzeng.com` runner 由調度 session 在 lab 停服務後退役。
- 不碰：`wrangler.jsonc`、`workers/`、Cloudflare 設定與 secrets、站台程式與內容。
