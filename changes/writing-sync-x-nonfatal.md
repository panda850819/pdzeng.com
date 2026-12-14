# writing-sync 的 X 失敗不再擋整輪

- 起因：主機每 30 分鐘跑 `bun run publish:writing`，它呼叫 `sync-writing.ts --require-x`，X 抓取一失敗整輪就丟錯，Substack 與 Telegram 也跟著沒更新、沒 commit。12-11 X 回 401 讓同步停了 6 小時；12-14 07:31 X 回 429 又失敗一次。
- `scripts/publish-writing.ts`：呼叫 `sync-writing.ts` 不再帶 `--require-x`。
- `scripts/sync-writing.ts`：沒帶 `--require-x` 時，xbird 非 0 結束、輸出 `ok:false`、JSON 壞掉、沒有 tweets 陣列、spawn 丟例外，或成功但過濾後 0 筆（且已有舊資料），一律保留上一次同步的 X 貼文，並用 `console.warn` 印一行固定格式：`WARN: X sync failed (<原因>); keeping <N> previously synced X posts (newest <ISO 時間或 none>)`。原因只取第一行、最多 200 字元。總結行的 X 顯示 `(preserved)`，整輪 exit 0，Substack／Telegram 照常寫入。
- `--require-x` 保留給手動嚴格模式，行為不變：xbird 失敗丟錯；過濾後 0 筆時由 `mergeArchive` 拒絕覆蓋舊資料。
- 為什麼 exit 0 加警告：主機的 fleet-health 看 systemd unit 是否失敗。X 的 429／401 是暫時性或憑證問題，不該讓 Substack／Telegram 一起停，也不該觸發告警。代價是 X 長期失敗會變安靜，所以警告行格式固定，之後可以據此加 staleness 檢查（後續處理，不在這次）。
- 不碰：Substack／Telegram 的錯誤行為（失敗仍讓整輪失敗）、`--require-x` 以外的 CLI 介面、`workers/`、頁面與元件、`content/`、`.github/`、部署流程、主機上的 service 設定。
