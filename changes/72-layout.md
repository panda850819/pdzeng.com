# 版面基礎：統一頁寬、中文去負字距、H1 行高、首頁減分隔線

## 做了什麼

- `app/globals.css` 新增 `.page`（最寬 1320px、置中、左右內距 `clamp(20px, 4vw, 60px)`，沿用首頁原本的數值）與 `.page-read`（直接子元素最寬 45rem）。兩者放在 `@layer components`，子元素自己的 `max-w-*` 仍然優先。
- 所有頂層頁外層容器改用 `.page`：閱讀頁（about、now、cv、writing、substack、work/[slug]、writing/[slug]）加 `.page-read`；work、projects、uses、404、styleguide 用全寬。首頁 `.home` 拿掉自己的寬度與內距，改掛 `.page`。
- `.display-tracking` 只作用在 `:lang(en)`；首頁 hero 句子與 chip 的 -0.01em 拿掉。
- H1 用的 `text-4xl` 行高 token 改成 46/36（約 1.28）。
- 首頁「工作」與「工作之外」列表拿掉上框線與每列下框線，只靠列距分組。

## 為什麼

1440 寬下各頁標題左邊界在 118–360px 間跳，中文標題被負字距擠壓，H1 行高 1.11 讓中文換行太擠，首頁分隔線過多。對齊 guizang.ai 的單一容器與節制感（#72）。

## 不碰

`components/writing-list.tsx`、`components/uses-cabinet.tsx`、`lib/uses-data.ts`、`/about` 內文（只改外層 className）、uses-cabinet 的 CSS、頁首、頁尾、配色、首頁「寫作」區的列分隔線。
