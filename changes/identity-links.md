# IG／Threads 身分連結，與有圖短貼的來源卡

- 身分連結：`lib/site-links.ts` 的 `socials` 加個人 Instagram（`instagram.com/panda8.19`）與 Threads（`threads.com/@panda8.19`），頁首選單、頁尾、/about/ 聯絡區、JSON-LD Person `sameAs` 都讀它，所以一起出現；`lib/llms.ts` Profiles 也加。socials 的連結改成 `rel="me noreferrer"`（`ExtLink` 的 `me`），讓 Threads／Mastodon 這類服務能反查身分。
- WalkinCat 的 `walkincat2020` 是品牌帳號，不放個人 socials 與 `sameAs`。它放在 /projects 的 WalkinCat 卡片旁：專案 schema 加 optional `instagram`（`velite.config.ts`），卡片下方是獨立的 `a.proj-social`，不在卡片連結裡，連結只用 `rel="noreferrer"`。llms.txt 的 WalkinCat 那行註明這是品牌帳號。
- 有圖短貼的來源卡：Telegram 對有附圖的貼文只給圖片，同步存成 `targetUrl` 等於貼文本身的 image-only 預覽，所以 `sourceCardFor` 判它不連別處、`telegramNote` 又刪掉網址，內文網址點不到（5345 `git-wrapped.com`、5347 `ai.sat.cool`）。現在 `sourceCardFor` 遇到 image-only 預覽時改用 `sourceCardFromText` 從內文取網址做來源卡；圖片由 `postImageFor` 交回貼文本身，仍在撐滿的 t.me 連結底下（`pointer-events: none`），列表放右側大欄、格狀放在卡片上方 16:9。
- 為什麼在顯示層算、不在同步時存：一則貼文只有一個 `preview` 欄位，存成來源卡就得把圖片移進卡片、圖片會改連到外站。顯示層每次從內文算，新同步的與 `writing-sources.json` 裡的舊資料走同一條路，也不必改這個每 30 分鐘被主機改寫的檔。
- 不碰：robots.txt、部署設定與 workflows、X 同步、Substack 與 RSS、`content/writing-sources.json`。
