# AGENTS.md — pdzeng.com

Panda 的個人網站。開發指令、架構、內容與部署寫在 `README.md`；共用規則見 panda850819/panda-home（`rules/README.md`）。下面只寫本 repo 專屬規則，兩者衝突時停手回報。

## Checkout

- `~/pangpang/apps/pdzeng.com` 是主 checkout：只 `git fetch`、只拿來開 worktree（`git worktree add --detach /Users/panda/pangpang/wt/<task> origin/main`），不在上面切分支、不改檔。主機的 `publish:writing` 排程也用它。

## 驗證

- PR 改到頁面、元件、樣式、內容的呈現方式、`workers/` 或轉址時，先用 `.claude/skills/verify-pdzeng`（`SKILL.md`）在本機跑一次跟正式站同形狀的實例，跑相關功能的 journey，再把 `steps.log` 的關鍵行與證據路徑寫進 PR 本文的 `## Verification` 段（panda-home `rules/collab.md`「驗證紀錄」），不另建 `verifications/` 檔。`bun run dev` 沒有 Worker，不能拿來驗證。
- 改了某個功能的行為，同一支 PR 要一起更新 `.claude/skills/verify-pdzeng/features/` 對應的檔案與 `journeys/` 對應的腳本。
