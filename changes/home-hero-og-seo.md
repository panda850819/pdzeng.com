# 首頁 hero 精簡、選單加新聞、OG 圖只留簽名、meta 整理

- 首頁 hero：拿掉 h1 下的成果段落（TONX／Yei 數字，CV 頁已有）。「待過…」「平常寫…」兩行改成比 h1 小一級；chip 跟文字基線對齊（`vertical-align: middle`），字級與旁邊文字一致。
- 「工作之外」：拿掉深色卡片底，改成跟「工作」一樣的純文字區塊；原本亮色是深卡、暗色幾乎看不出卡片，兩邊層級差太多。
- 選單：`lib/site-links.ts` 加「新聞」→ https://news.pdzeng.com/ ，頁首、手機選單、頁尾都會出現。
- OG 圖：只留 pdzeng 簽名，拿掉 Panda Zeng、pdzeng.com 和 tagline。不畫字就不需要字型，刪掉 `assets/fonts/`（字型子集、OFL、README）與 `OG_TAGLINE`；字型測試換成「OG 圖原始碼沒有文字、不載字型」。
- meta：根 layout 加共用 `openGraph`（`url: "./"`、siteName、locale、type），子頁因此都有 og:url／og:type，og:url 跟 canonical 一致。WebSite JSON-LD 的 author 改成只引用 `#person`，knowsAbout 與「熊貓隨口說」別名併進 `lib/json-ld.ts` 的唯一 Person。
- 不碰：首頁 title／description 文字、`/cv/en/` 的 og:locale（頁面層覆寫 openGraph 會蓋掉繼承的 og:image，所以不改）、deploy workflow、content/。
