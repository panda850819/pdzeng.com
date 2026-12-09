# /about 鬆開間距、header 加入工具

## 做了什麼

- 副標併入 H1 第二行，同字級、灰色（`.about-tagline` 改為 H1 內的 span）。標題字級隨寬度縮放：手機 28px，桌機 36px。
- 標題到內文 120px（桌機）／64px（手機）。
- 文章欄上限 36rem，內文 16px/1.75、muted 色；首段保持墨色、放大，隨寬度縮放。
- 兩欄改 1.2fr : 1fr，欄距 `clamp(3rem, 12vw, 13rem)`；每筆經歷間距 1.75rem；數據與聯絡區上距 6rem。
- `lib/site-links.ts`：/uses（工具）併進 `pages`，header 與頁尾都有；刪掉只剩它一項的 `footerOnlyPages`。

## 不碰

頁面外層容器、全站 H1 規則與 token、/uses 與 /writing 內容、既有文字事實、workflows、部署、密鑰。

## 第二輪（Panda 回饋）

- 標題改「關於 Panda」。
- 欄距縮為 `clamp(2.5rem, 6vw, 6rem)`（1440 寬 120px），原本 173px 太空。
- 內文依主題分三段，各有小標：「從工程走進 Web3」「一路做營運」「現在」；事實不變，句子重寫讓每段只講一件事。WalkinCat 併入第一段。
- 先拿掉「案例」：內文兩個案例連結、關鍵數據「TONX 團隊」的連結都移除；`tests/e2e-home.test.js` 改為斷言 /about 不連任何 /work/<slug>/。

## 第三輪：關掉 /work/（Panda 回饋）

- 刪除 `app/work/`（/work/ 與兩篇案例頁不再輸出）；`content/work/*.md` 保留，之後要開回來只需還原路由。
- 導覽（header、頁尾）拿掉「工作」；首頁「看完整經歷」改連 /cv/；/now/ 的過往職位一律連 /cv/。
- sitemap 拿掉 /work/ 與案例；`public/llms.txt` 拿掉 Case studies 段。
- 測試改為斷言 /work/ 不輸出、任何頁面不連 /work/。
- 已上線的 /work/ 網址之後會是 404，沒有加轉址。
