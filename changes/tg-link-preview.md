# 隨口說的連結預覽：沒預覽時補來源卡，貼文與連結分成兩個點擊目標

- 起因：Telegram 沒替內文網址產生預覽時（例：5417，內文「你好 拓荒科技 https://news.pchome.com.tw/…」），`telegramNote` 把網址刪掉，畫面只剩「你好 拓荒科技」，網址消失；而且整列是一個連到 t.me 的 `<a>`，預覽卡點下去也只能去 Telegram。
- 補來源卡：`lib/link-preview.ts` 的 `sourceCardFromText` 取內文第一個完整網址（略過被摘要截斷、結尾是「…」的），`targetUrl` 是該網址、`siteName` 與 `title` 是去掉 `www.` 的主機名，不連外抓 OG。同步（`scripts/sync-writing.ts`）在 Telegram 沒給預覽也沒有圖時用它；`lib/writing.ts` 在建置時對舊短貼套同一個函式，所以不改 `content/writing-sources.json`。
- 為什麼舊資料用顯示層補、不寫一次性補資料：`writing-sources.json` 每 30 分鐘由主機同步推上 `main`，這支 PR 一改它就會跟同步 commit 衝突；建置時補可以涵蓋全部 39 則，也不留一次性腳本。
- 兩層連結：貼文文字是 `a.post-link`，`::after` 撐滿整列或整張卡，連 t.me；預覽連到別處時（`sourceCardFor`：`targetUrl` 不等於貼文網址）是獨立的 `a.source-card`，`z-index` 蓋在撐開的連結上，新分頁、`rel="noreferrer"`、至少 44px 高。只有圖片、目標就是貼文本身的預覽留在單一連結裡。沒有文字的貼文，貼文連結用 sr-only 名稱「在 Telegram 看原貼文」／「Open the original Telegram post」。
- 列表檢視：預覽連到別處時，圖片從右側大欄移進來源卡（5.5rem 方形縮圖），跟格狀一致；只有圖片的貼文維持右側大圖。
- 首頁隨口說：貼文連結下方另加一個 `.posts a.src` 來源連結（`siteName` ↗）。只是主機名的標題跟裸網址一樣不上首頁（`lib/home-data.ts`）。
- 不碰：Substack 與 RSS、部署設定與 workflows、X 同步、`content/` 資料。
