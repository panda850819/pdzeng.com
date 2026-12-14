# 設計評審回饋第一版（critique v1）

## 做了什麼

- 導覽：頁首收成「寫作、專案、關於、新聞↗」＋「預約聊聊」CTA、EN／中 語言切換、亮暗。「寫作」連到文章（`/substack/`），文章與隨口說（`/writing/`）頂部共用一組「寫作分頁」切換，兩個網址都照舊。頁尾是同一組項目、同樣命名，再加首頁、工具、履歷；工具與履歷離開頁首，履歷併進「關於」（`/about/` 標題下有「看履歷 →」）。
- 聯絡 CTA：頁首與頁尾都是「預約聊聊」，連 Calendly。
- 首頁：hero 下新增滿版 t2 色帶「現況」（這次唯一的品牌時刻），文案放 `lib/home-data.ts` 的 `AVAILABILITY`，「約個 Call 聊聊」連 Calendly。hero 第三行改成先 Substack 後隨口說，寫作區隨口說從 4 則減到 3 則。手機版工作列較緊湊，工作之外收成一列膠囊。
- 經歷年份：首頁與 /about/ 的期間改由 `lib/cv-data.ts` 算出（`shortPeriod`），不再手寫；Yei Finance 顯示 `2026.01–08`。
- 404：繁中、`.cta` 按鈕、「到文章找找」→ `/substack/`，另有一行英文和英文首頁連結；拿掉 blog.pdzeng.com 的說法。
- 無障礙：所有開新分頁的連結經 `components/ext-link.tsx`，報讀器會唸到「（開新分頁）」／「(opens in new tab)」，↗ 照樣只做視覺；亮暗按鈕加 `aria-pressed`。
- 全站英文版：`/en/`、`/en/about/`、`/en/projects/`、`/en/substack/`、`/en/writing/`、`/en/uses/`、`/en/now/`、`/en/cv/`。每頁是同一個頁面元件吃 `locale`（`components/pages/*`）；介面字串集中在 `lib/i18n.ts`（`ui` 給 client 元件，`copy` 只在 server 用，不進 client JS）；內容翻譯放在對應中文資料旁邊（hero、工作之外、Now、Uses、專案 `descriptionEn`、`content/work/en/` 案例）。hreflang alternates、sitemap 都收了英文頁。`/cv/en/` 由 Worker 301 到 `/en/cv/`；Worker 對 `/en/` 頁用 HTMLRewriter 把 `<html lang>` 改成 `en`，client 端導覽時由 header 同步。
- 其他：/writing/ 桌機改用跟文章頁一樣的標題列；深色模式頁尾卡改深一階並加一圈細框；頁尾高度跟著內容（拿掉 `min-height: max(80svh, 600px)`）；/uses 圖示 hover 改成不回彈的 ease-out；首頁 logo 加 `fetchPriority="low"`，其他頁 prefetch 首頁時不再帶出沒用到的 logo 預載。

## Design tokens（第 16–19 項）

字型、字級、行高、字重、間距、顏色、動效都集中在 `app/globals.css` 的 `@theme`，Tailwind 的 `text-*`、`leading-*`、`p-*`／`gap-*`、`bg-*`／`text-*`、`ease-*` 都吃同一組；/styleguide 展示全部。

- 字級：7 階（xs 12、sm 14、base 16、lg 20、xl 20→28 流體、2xl 24→36 流體、3xl 40），每階帶預設行高。行高 1／1.3／1.4／1.6／1.75（中文內文沿用 1.75），字重 400／500／700／900。例外：lockup 的四個字級（是 logo 尺寸）、文字內的 em 比例（chip 0.8em、↗、code）。
- 間距：4px 一步，只用 1 2 3 4 6 8 12 16 24（4–96px），加兩個流體：`--spacing-block`（32→64，區塊內標題到內容）、`--spacing-section`（80→144，區塊之間）。CSS 用 `--spacing(n)`。例外：文字內的 em 間隙（chip、↗、code、單位）、滿版用的 `calc(50% - 50vw)`、頁面左右的 `clamp(--spacing(4), 4vw, --spacing(16))`。
- 顏色：原色 `--olive --cream --ink-g --neon --olive-deep`，語意 token `canvas ink bamboo muted faint line surface surface-strong`（＋ neon olive cream）。t1／t2 與亮暗都用同一組名稱；首頁的 `--ink-soft/--ink-faint/--rule`、`surface-1/2/3`、`hairline`、`glass`、`bamboo-dim`、`ember` 併入或刪除。OG 圖與 favicon 讀不到 CSS，改從 `lib/brand-colors.ts` 取，值是 CSS token 實際渲染出的 sRGB（舊的 #282c20／#b6f36a 已和網站不一致）。
- 字型：display＝Mona Sans（標題與介面）、body＝PingFang／Noto Sans TC、serif＝Instrument Serif（只有 lockup）、mono＝系統 mono（`--font-mono`）。拿掉沒用到的 Instrument Serif italic。
- 圖示：`components/icon.tsx` 一個元件（24 格、1em、stroke 2、圓端點、currentColor），外連 ↗ 由 `ExtLink` 帶出、同元件內有 sr-only「開新分頁」；CTA 也改用 `ExtLink`。
- 動效：`--ease-standard`、`--ease-out`（＋ linear）與 `--duration-fast/base/slow/long`（120/200/320/700ms），Tailwind transition 預設也接上；`prefers-reduced-motion` 只剩檔尾一個區塊。gsap 與 lenis 保留（見 PR 本文）。

## 為什麼

Panda 2026-12-14 看完設計評審後確認的 15 項回饋，加上同日補的第 16–19 項（字級、間距、字型與顏色、圖示與動效統一成一套 tokens）；現況文案同日確認。

## 不碰

隨口說與 Substack 文章內容本身（不翻譯）、`content/writing-sources.json` 與同步腳本、`.github/workflows/`、`wrangler.jsonc`、部署、密鑰、依賴。
