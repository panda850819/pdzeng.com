# /projects 拆卡片、改中文

## 做了什麼

- 參考 guizang.ai/works：「01 精選」用封面圖卡（xbird、WalkinCat），「02 開源與更多」用編號表格（名稱、說明、分類、星數），其餘專案和 GitHub 同步的 repo 都進表格。
- 封面用 CSS 畫，不用截圖：xbird 是終端機（指令取自 README）、Murmur 是語音波形、WalkinCat 是品牌字樣（`components/project-cover.tsx`，依標題對應）。
- xbird 升為專案（`content/projects/xbird.md`），schema 加 `order` 排序。
- 拿掉卡片描邊、Featured 徽章。
- H1 改「專案」＋灰色副標（共用 `page-title`／`page-tagline`）；開源區標題改「開源動態」。
- `content/projects/*.md` 說明翻成中文、`locale: zh-TW`；事實不變。GitHub 同步的 repo 說明維持原文（標 `lang="en"`）。

## 不碰

`lib/github.ts` 同步邏輯、其他頁面、workflows、部署、密鑰。
- 第三輪（Panda 2026-12-09 約 23:55：「都換」；約 23:58：「加上」，在另一個 session 轉述）：
  - xbird、WalkinCat 改用做好的封面圖（`public/projects/*.webp`，1200×750），schema 加 `cover`；刪掉 CSS 畫的封面元件。
  - WalkinCat 說明維持「寫 AI、生產力與 Web3」（Panda 2026-12-10：「寫 AI、生產力與 Web3」），和 /about、履歷一致；連結改到 walkincat.org。
  - header 導覽加「專案」，排在「文章」之後。
