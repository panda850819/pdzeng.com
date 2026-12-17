# RSS 帶 Substack 全文

- 起因：`/rss.xml` 每篇只有 180 字摘要；Substack feed 的 `content:encoded` 本來就有全文，同步時被丟掉。
- `scripts/sync-writing.ts`：同步時把每篇 Substack 的 `content:encoded` HTML 原樣存到 `content/writing-fulltext.json`（以文章 id 為 key）。feed 這次沒回的舊文保留先前的全文；feed 失敗照舊整輪失敗、不寫檔；feed 有文章但全部沒有全文時拒絕覆蓋。
- `content/writing-sources.json` 格式不變，不放全文；只有 `app/rss.xml/route.ts` 讀全文檔（`tests/rss.test.js` 檢查）。
- `app/rss.xml/route.ts` + `lib/rss.ts`：`<rss>` 加 `xmlns:content`，有全文的項目加 `<content:encoded>`（CDATA，內文的 `]]>` 拆成兩段，去掉 XML 1.0 不允許的控制字元）；`<description>` 照舊放摘要。
- `scripts/publish-writing.ts`、`scripts/check-writing-snapshot.ts`：兩個快照檔一起檢查、一起 commit、失敗時一起還原。
- 不碰：頁面 UI、其他 route、`wrangler.jsonc`、`.github/workflows/`、部署。
