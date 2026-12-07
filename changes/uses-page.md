# /uses 頁：抽屜式工具與服務清單

## 做了什麼

- 新增 `/uses/`：四區（基礎設施、開發、AI 團隊、日常工具），每區一個「櫃子」，每項一格抽屜；拉開抽屜看到一句「用來做什麼」。
- 資料單一來源在 `lib/uses-data.ts`（型別化），頁面 `app/uses/page.tsx` 只負責渲染，互動在 `components/uses-cabinet.tsx`。
- 抽屜是 `<h3><button aria-expanded aria-controls>`＋有 id 的面板；Tab／Enter／Space 可完整操作，同區抽屜可用方向鍵與 Home／End 移動焦點；可同時拉開多格，另有「全部拉開／全部收回」。
- 面板內容在靜態 HTML 裡；收合用 `grid-template-rows: 0fr` 加 `visibility: hidden`（不進無障礙樹與 Tab 順序），沒有 JS 時 `<noscript>` 樣式讓全部內容攤開。
- `prefers-reduced-motion: reduce` 時所有抽屜轉場為 0，立即切換。
- 桌機（≥1024px）左欄區塊標題 sticky、右欄三欄櫃子；手機單欄，抽屜按鈕高 64px。
- 接線：footer 頁面清單加「工具」（`lib/site-links.ts` 的 `footerOnlyPages`）、`app/sitemap.ts` 加 `/uses/`、頁面 metadata 有 title／description／canonical。
- 測試 `tests/uses.test.js`：資料禁字清單、每區至少一項、每項恰好一句、輸出 HTML 的按鈕／面板對應、sitemap 與 footer 連結。
- 執行長只寫職稱，不放個人姓名（Panda 2026-12-07 決定）；測試鎖定資料與靜態 HTML 都不含該姓名。

## 為什麼只接 footer

header 已有 5 個頁面連結加「聯絡我合作」與主題切換，手機另有選單；`/now/`、`/projects/` 也沒進 header。`/uses/` 屬於補充頁，放 footer 與 sitemap 即可。

## 不碰

`.github/workflows/`、`wrangler.jsonc`、`workers/`、`content/writing*`、`docs/redirect-map.json`、`package.json` 依賴、既有頁面版面與文案（除了 footer 多一個連結）、密鑰、部署流程。
