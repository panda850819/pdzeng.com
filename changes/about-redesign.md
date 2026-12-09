# /about 改版：主張副標、放大首段、經歷、數據與聯絡區

## 做了什麼

- H1 下方加灰色主張副標，文字來自 `lib/site-meta.ts` 新增的 `POSITIONING`；`SITE_TITLE`、`SITE_DESCRIPTION`、`OG_TAGLINE`、`OG_ALT` 改成由它組出，輸出字串不變。
- 首段加 `about-lead`，字級是內文的 1.3 倍。
- 桌機（≥768px）左文右經歷兩欄，手機單欄。經歷直接渲染 `lib/home-data.ts` 的 `jobs`（首頁「工作」同一份資料），底下連到 /cv/。
- 「關鍵數據」由 `lib/about-data.ts` 的 `aboutFacts()` 算：短貼與長文數用首頁同一支 `writingStats(writing-sources.json)`，Web3 年份用 `WEB3_SINCE`，TONX 團隊人數從 `content/work/tonx-ops-from-zero.md` 的 summary 解析，對不上就讓 build 失敗。
- 原本最後一段的聯絡方式改成獨立「聯絡」區，連結來自 `lib/site-links.ts` 的 `socials`；「完整經歷在 CV」移到經歷欄底。
- 新樣式全部放在 `app/globals.css` 結尾的 `/about/` 區塊：沒有卡片、框線、彩色線、斜體。
- 新測試 `tests/e2e-about.test.js` 驗靜態輸出的副標、首段、經歷順序、數據數字與聯絡連結。

## 不碰

頁面最外層容器 className、`.display-tracking`、全站 H1 規則與 token、`components/writing-list.tsx`、`components/uses-cabinet.tsx`、首頁元件、/writing、/uses、既有文字事實、workflows、部署、密鑰。
