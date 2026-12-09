# /projects 拆卡片、改中文

## 做了什麼

- 專案與開源動態改成無框、無底色的兩欄清單；拿掉 Featured 徽章與 hover 位移。
- H1 改「專案」＋灰色副標（共用 `page-title`／`page-tagline`）；開源區標題改「開源動態」。
- `content/projects/*.md` 說明翻成中文、`locale: zh-TW`；事實不變。GitHub 同步的 repo 說明維持原文（標 `lang="en"`）。

## 不碰

`lib/github.ts` 同步邏輯、其他頁面、workflows、部署、密鑰。
