# verify-pdzeng：補齊 journey、功能地圖對齊 main

## 做了什麼

- 功能地圖對齊目前 main：導覽改為 隨口說／文章／專案／工具／關於／履歷；`uses-cabinet` 換成 `uses-page`（工具卡片、官網連結、圖示）；隨口說拿掉總數斷言；legacy-redirects 加上暫停的 `/work` 302 和 404 頁。
- 新增 `journeys/site-navigation.mjs`、`writing-feed.mjs`、`uses-page.mjs`、`legacy-redirects.mjs`。現在五個功能都有實跑過的 journey。

## 為什麼

#91 的地圖是照落後的本機 checkout 寫的，跟目前 main 有四處不符。照那份地圖跑 journey 會失敗，原因是地圖錯，不是網站壞了。

## 不碰

網站程式、內容、部署、CI workflow。
