# 清掉 knip 報的死 export，加 knip.json 擋誤報

- 起因：每週冗餘稽核（issue #56，`knip@6.48.0`）把 runtime 才載入的腳本、velite 設定與 `#content` 別名報成未使用，真正的死 export 混在誤報裡看不出來。
- `lib/content.ts`：刪掉 `allWriting` 與型別 re-export `Writing`／`Project`／`Work`（沒人 import）。
- `lib/cv-data.ts`：`cv.en` 的解構只留 `experience`（`tests/cv-data.test.js` 用到）；`summary`／`achievements`／`education`／`skills` 沒人 import，拿掉。
- `lib/llms.ts` 的 `substackLines`、`lib/writing.ts` 的 `WritingSource`／`WritingCategory`：只在檔內用，改成不 export。
- `knip.json`：把 verify-pdzeng 的 journeys 與 `scripts/lib.mjs`（`pdz journey` 執行時載入）、`docs/qa/**` 量測腳本、`scripts/*.{ts,mjs}`、`velite.config.ts`（velite CLI 讀）列為 entry。
- `#content` 指向 velite 產生、git 不追蹤的 `.velite/`：稽核只裝依賴不 build，所以解析不到。用 `ignoreIssues` 只對 `lib/content.ts` 關掉 unresolved。沒用 `ignoreUnresolved`，因為 build 過之後別名解析得到，knip 會多印一行「Remove from ignoreUnresolved」hint，輸出就不再是空的。`lib/content.ts` 裡其他打錯的 import 交給 `tsc` 抓。
- 不碰：頁面呈現（`out/` 正規化 buildId 後逐檔相同）、`content/`、`workers/`、`wrangler.jsonc`、`.github/workflows/`、部署、稽核設定。
