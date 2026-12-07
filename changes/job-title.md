# 職稱與搜尋摘要：跟首頁 hero 一致

## 做了什麼

- `lib/site-meta.ts`：分頁標題改成 `Panda Zeng｜用 AI 幫公司成長的 Operator`，描述改成以「用 AI 幫公司成長的 Operator」開頭、營運與人資當背景；OG 圖下方那行字改成 `用 AI 幫公司成長的 Operator · Ops & HR`，OG 圖的 alt 跟著改。首頁的 og:title、twitter:title 和描述都讀這幾個常數。
- `lib/json-ld.ts`：Person 的 `jobTitle` 從 `Operations Manager` 改成 `Operator`。Person 沒有 description 欄位，不另外加。
- `public/llms.txt`：開頭摘要和 Role 那行改成 operator 的說法，其他行不動。
- `assets/fonts/NotoSansTC-og-subset.ttf`：照 `assets/fonts/README.md` 的步驟重新產生，涵蓋新 tagline 的字（幫、司、成、長、的）；README 寫明 `og-text.txt` 的內容。
- 測試改成新字串：`tests/e2e-home.test.js` 的 head 標籤和描述，`tests/seo-structured-data.test.js` 改成直接檢查 `jobTitle` 是 `Operator`。首頁畫面上不出現「Operations Manager」的檢查保留。

## 為什麼

首頁 h1 已經改成「Panda Zeng，用 AI 幫公司成長的 Operator。」，但搜尋引擎和 AI 問答會讀的分頁標題、描述、OG、Twitter 標籤、JSON-LD 和 llms.txt 還寫「營運與人資｜Operations Manager」。Panda 2026-12-07 在 issue #66 選了選項 1：跟 hero 一致，`jobTitle` 用「Operator」，營運與人資的經歷當背景。

## 不碰

首頁 hero 和其他頁面的內文、/about/ 和 /cv/ 的文字、文章頁的 metadata、OG 圖的版面、`.github/workflows/`、`wrangler.jsonc`、部署流程、密鑰。
