# 首頁改版：方向 A

## 做了什麼

- Hero 改成一句話：`Panda Zeng，用 AI 幫公司成長的 Operator。` 前東家 TONX、Yei Finance、WOO Network 和開源專案 Murmur 做成可點的小標籤，連結從 `jobs` 和 `allProjects` 查，查不到就讓 build 失敗。不寫現職。
- 資料單一來源在 `lib/home-data.ts`：`HeroPart` 三種（lead、key、chip），`heroLines` 是一行一個陣列；`app/page.tsx` 用一個 switch 把 part 對到元素。
- 數字列（短貼數、長文數、Web3 起始年）和寫作區（最新 3 篇 Substack、最新 4 則隨口說）由 `writingStats` 和 `latestWriting` 兩個純函式從 `content/writing-sources.json` 算出，不寫死。
- 區塊編號 01 工作、02 工作之外、03 寫作；工作之外放進暗色卡片。
- 開場動畫的旗標從 `sessionStorage` 改成 `localStorage`，每個瀏覽器只播一次；reduced motion 仍然不播。
- 刪掉改版後沒有人用的東西：hero 簽名、Route 圓點、Now 卡、`lately` 區塊、`nowSummary`、`motion.tsx` 裡的 hero 和 duel 動畫、`motion-ok` class，以及對應的 CSS。
- /substack/：「到 Substack 訂閱 →」移到副標下方，第一屏就看得到；文章清單改讀 `content/writing-sources.json`（跟首頁同一份），日期換成台北時間，補上〈管理隨筆 #1〉。刪掉手寫的 `lib/substack-articles.ts`，`public/llms.txt` 也補上這篇。

## 為什麼

Panda 2026-12-07 看過三個方向的原型（A 保留個性、B 白紙安靜、C 白紙加暗色工作之外）後選 A：保留橄欖綠、米色和螢光綠，版面借安靜的結構，打開就看到內容。舊版第一屏只有簽名和「Operations Manager」，Panda 8 月底已離開 Yei Finance，這個職稱不再對應現況。

## 不碰

全站 header、footer、`ContactCta`、其他頁面、`content/writing-sources.json` 與同步腳本、`site-meta` 的標題和描述、`.github/workflows/`、`wrangler.jsonc`、部署流程、密鑰。
