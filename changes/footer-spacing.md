# 頁尾卡片兩欄對齊與間距

- 對齊：`.fcols ul` 原本各自在兩列 grid 裡垂直置中，左欄 8 項、右欄 5 項（#124 加了 Instagram、Threads）就上下錯開約 50px。改成 `align-self: start`，兩欄從同一條線開始，「頁面」「找我」與兩欄第一個連結同高。
- 間距：每個連結改成 `inline-flex`、最少 44×44px，清單用 flex `gap: --spacing(1)`，字與字之間至少 13px；原本只在 760px 以下有 44px 規則，桌機沒有。
- 字型：zh 版連結原本加 `.cjk` 改用 body 字型，「SIDE PROJECTS」變成寬的 PingFang 大寫、左欄幾乎貼邊。拿掉 `.cjk`，全部用 display 字型（中文字形本來就退回 PingFang），跟右欄一致。
- 欄寬：側欄從 `minmax(150px, 1fr)` 改 `minmax(0, 1fr)` 加 `column-gap`，窄桌機寬度時字換行而不是撐出卡片；761px 時「SIDE PROJECTS」換成兩行。
- 箭頭：「新聞 ↗」的箭頭改絕對定位掛在字右側，字本身留在欄中線。
- 手機：簽名寬 `84vw` 在 390px 以下比卡片內容寬（溢出 1–6px），改 `min(84vw, 100%)`。
- 選單：「找我」的連結原本 44px 置中，「X」比其他項目往右縮；改靠左。小螢幕（320×568）選單比畫面高 85px，預約聊聊看不到也捲不到；改成 `overflow-y: auto` 加 `justify-content: safe center`；選單開著時 Lenis 是 stop 狀態，會吃掉 wheel／touchmove，所以 `#mnav` 加 `data-lenis-prevent`，原生捲動才會發生（QA 在 #126 抓到）。
- 驗證：新 journey `footer-layout.mjs` 量 1440–320px、中英、亮暗的小標高度差、行距、觸控目標、內距、溢出與重疊；選單用真的滑鼠滾輪與觸控滑動捲到底，斷言預約聊聊可點。
