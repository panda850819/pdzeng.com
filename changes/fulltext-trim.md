# 只有空白的 Substack 全文不再蓋掉已存全文

- 起因：`mergeFulltext` 用 `fresh[id] || previous[id]`，空字串會退回舊全文，但只有空白的 `content:encoded` 會蓋掉已存全文，RSS 那篇的全文變空白（#119）。
- `scripts/sync-writing.ts`：新增 `hasFulltext`（`trim()` 後非空，含 U+00A0）。建 fresh 全文時、`mergeFulltext` 選新舊時、「feed 全部沒全文就拒絕」的判斷，都把只有空白的值當成沒有全文。
- 不碰：其他同步行為、`content/`、頁面、`workers/`、`.github/`、部署。
