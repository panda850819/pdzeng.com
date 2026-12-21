# Substack 文章收進站內，變成 /writing/<slug>/ 文章頁

- 起因：Panda 2026-12-21 要讀者在 pdzeng.com 上就能讀完文章，不被丟去 Substack；文章頁保留回 Substack 原文的連結，並提供 Substack email、Substack RSS、部落格 RSS 三種訂閱。
- 文章頁：`app/writing/[slug]/page.tsx` + `components/pages/essay-page.tsx`，用 `content/writing-fulltext.json` 渲染；`lib/essays.ts` 拿掉 Substack 自己的訂閱表單與圖片工具列、把只靠 Substack 腳本顯示的 tweet／文章／mention 嵌入改成連結、站內文章互連改指站內頁、標題層級排在頁面 h1 之下、圖片 lazy。
- slug：在 `lib/substack-originals.json` 的四篇用舊 blog slug（`harness-2026-04`、`busy-but-nothing-done-2026-feb-mar`、`2026-01-monthly`、`2025-year-in-review`）；Substack slug 只是代碼的六篇，照 Panda 2026-12-21 同意的好讀 slug 寫在 `lib/essay-slugs.json`（`management-notes-01-one-on-ones`←`1-1-on-1`、`same-afternoon`←`ba5`、`almost-thirty`←`29999`、`pangpang-forever`←`0af`、`agile-is-not-agile`←`6cd`、`busy-is-not-productive`←`478`）；之後的新文章用 Substack slug。規則只在 `lib/writing.ts` 的 `essaySlug()`。
- 指向站內：`/substack/`、`/en/substack/`、首頁寫作區、`/rss.xml` 的 link／guid、sitemap、`llms.txt`、canonical、BlogPosting JSON-LD（`sameAs`／`isBasedOn` 指 Substack 原文）；全站 `<head>` 加 RSS alternate。
- 轉址：`/writing/<slug>` 不再 301 到 Substack；`/blog/<舊slug>`（含 blog.pdzeng.com）301 到站內文章頁；`/writing/<Substack slug>` 對到用舊 slug 或好讀 slug 的文章時 301 到該頁（例如 `/writing/0af` → `/writing/pangpang-forever/`）；`docs/redirect-map.json` 四筆改指站內。
- 目錄：Panda 2026-12-21 要文章能從右側目錄點了跳到該段。build 時 `lib/essay-toc.ts` 用標題文字替 h2／h3 產生 id（中文保留、標點拿掉、重複加 `-2`、不撞頁面既有 id），`components/essay-toc.tsx` 在 1100px 以上畫成內文右側的 sticky 目錄（h3 縮排、目前段落 `aria-current="location"`、太長自己捲），以下改成標題下可展開的「目錄」；點了平滑捲動（reduced motion 直接跳）、標題停在固定頁首下方、網址換成 `#<id>`。沒有標題的文章（same-afternoon）不顯示。
- 全文必須存在：sync（`mergeFulltext`）與 build（`buildEssays`）在任何一篇沒有全文時直接失敗，有測試。
- 不碰：英文文章頁、部署設定與 workflows、sync 排程、Substack 端。
