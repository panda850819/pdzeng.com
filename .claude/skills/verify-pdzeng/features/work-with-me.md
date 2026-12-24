# Work with me

`/work-with-me/` 合作方式（英文 `/en/work-with-me/` Work with me）：標題下一句副標，接著 6 題 FAQ（可以怎麼合作、怎麼開始、第一個月、AI 導入、適合的團隊、費用），同時只開一題，第一題預設打開；每題答案一到兩段。頁尾一行「還有別的問題，直接約。」，下一行「預約聊聊」連 Calendly，最後是更新日期。文字在 `lib/work-with-me-data.ts`。

## Sub-features

- `faq-accordion`: 原生 `<details name="faq">`，打開一題時瀏覽器自動關上其他題；`summary` 右邊 `+`／`–`。
- `faq-paragraphs`: 每題答案是 `string[]`，一段一個 `<p>`；頁面不能出現「待確認」或 `[TBD]`。
- `faq-cta`: `.faq-cta` 一行說明，`.faq-cta-action` 裡是 Calendly 連結（新分頁），再下面 `.now-updated` 更新日期。
- `faq-i18n`: `/work-with-me/` 在 `TRANSLATED`，EN 切換到 `/en/work-with-me/`，sitemap 與 `llms.txt` 都列出。

## How to get to it (user POV)

- header 或 footer 的 `合作方式`，或首頁 hero 現況下的 `合作方式 →`。

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/work-with-me.mjs`. `work-with-me-desktop/` 與 `work-with-me-mobile/`（1280、390 寬）各 3 PASS：6 題且只有第一題開；點 `費用怎麼算？` 後只有它開、答案 2 段且沒有「待確認」；每題 1–2 段、頁尾連 Calendly、沒有水平捲動。Captures `01-first-open`, `02-cost-open`. `work-with-me-en/` 1 PASS：在 `/work-with-me/` 點 EN 到 `/en/work-with-me/`，一樣 6 題。

## Gotchas

- 舊的 `/work`、`/work/…`（含兩篇舊案例頁）都由 Worker 301 到 `/work-with-me/`（`workTarget`）；`/work-with-me/` 本身不在轉址範圍，`tests/site-worker.test.js` 有一條守著。
