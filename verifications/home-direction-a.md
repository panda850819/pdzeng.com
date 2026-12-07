# Verification: 首頁方向 A（#63）

## What was verified ／ 驗證項目
首頁改成方向 A：hero 一句話由 `lib/home-data.ts` 的 `heroLines` 渲染，小標籤連到 TONX、Yei Finance、WOO Network（網址取自 `jobs`）和 Murmur（取自 `content/projects/murmur.md`）；畫面上沒有「Operations Manager」，也沒有 Now 卡、簽名和路線圖。數字列由 `writingStats` 從 `content/writing-sources.json` 算出（Telegram＋X＝短貼，Substack＝長文）。區塊編號 01 工作、02 工作之外（暗色卡片）、03 寫作。寫作區由 `latestWriting` 取最新 3 篇 Substack 和 4 則隨口說，日期由新到舊，「全部 →」分別連到 `/substack/` 和 `/writing/`。開場動畫的旗標改存 localStorage，同一個瀏覽器的新分頁不再播放。390×844 和 1440×900、亮暗兩種模式都截圖檢查過。

## Command ／ 指令
```bash
bun run typecheck
bun run build
bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
python3 -m http.server 4363 --bind 127.0.0.1 -d out
ego-browser nodejs < shots.mjs   # 390×844、1440×900，亮／暗，第一屏、工作、寫作區，量 scrollWidth
ego-browser nodejs < ac4.mjs     # 清掉旗標 → 第一次載入播動畫；開新分頁 → 不播
```

## Result ／ 結果
```
typecheck exit 0；build exit 0（首頁靜態輸出）
bun test: 303 pass, 0 fail（16 files）
check-comments --diff: PASS (0 problems)；--baseline: PASS (0 problems)
390 light/dark: scrollWidth 390；1440 light/dark: scrollWidth 1440
工作之外卡片底色：亮 oklch(0.2382 0.01694 120)；暗 oklch(0.28332 0.01664 119.1)（比頁面的 olive 亮一階）
AC-4: { firstVisitIntro: true, flag: { local: '1', session: null }, newTabIntro: false }
數字列：930 則短貼 · 10 篇長文 · Web3 2018 至今（telegram 793 + x 137；substack 10）
```

## When ／ 時間或 commit
2026-12-07 21:00 Asia/Taipei（0959d7a）

# h1 寫全名 Panda Zeng

## What was verified ／ 驗證項目
首頁 h1 從 `Panda，…` 改成 `Panda Zeng，用 AI 幫公司成長的 Operator。`，名字搜尋對得上；靜態輸出只有一個 h1。

## Command ／ 指令
```
bun run build && bun run typecheck && bun test
grep -o '<h1' out/index.html | wc -l
bun scripts/check-comments.ts --diff origin/main
```

## Result ／ 結果
```
build exit 0；typecheck exit 0
bun test: 303 pass, 0 fail（16 files）
out/index.html: 1 個 <h1>，文字 = Panda Zeng，用 AI 幫公司成長的 Operator。
```

## When ／ 時間或 commit
2026-12-07 22:09 Asia/Taipei

# hero 小標籤改用公司 favicon

## What was verified ／ 驗證項目
首頁 hero 的 TONX、Yei Finance、WOO Network 小標籤改顯示自架的 favicon（public/logos/*.png，64x64），Murmur 維持字母 M。圖示尺寸與圓角跟原本字母標記一樣，亮暗兩種模式都看得清楚。

## Command ／ 指令
```
bun run build && bun run typecheck && bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
ego-browser：127.0.0.1:4319 服務 out/，390x844 與 1440x900 各截亮、暗
```

## Result ／ 結果
```
build exit 0；typecheck exit 0
bun test: 303 pass, 0 fail（16 files）
check-comments: PASS（diff 與 baseline）
三個 chip 的 <img> src = /logos/tonx.png、/logos/yei-finance.png、/logos/woo-network.png，naturalWidth 64
.mark 盒子：390 寬 13.44px、1440 寬 20.16px，img 與 Murmur span 同尺寸，border-radius 50%
```

## When ／ 時間或 commit
2026-12-07 22:18 Asia/Taipei

# /substack/ 訂閱連結上移、文章清單改讀 writing-sources

## What was verified ／ 驗證項目
AC-7：/substack/ 的「到 Substack 訂閱 →」移到副標下方，390 與 1440 第一屏都看得到；文章清單改讀 `content/writing-sources.json` 的 Substack 筆數（10 篇），最新一篇是〈管理隨筆 #1〉。顯示日期由 UTC 換成台北時間，與刪掉的 `lib/substack-articles.ts` 原有 9 篇日期一致。

## Command ／ 指令
```
bun run build && bun run typecheck && bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
ego-browser：127.0.0.1:4319 服務 out/，/substack/ 在 390x844 與 1440x900 各截亮、暗
```

## Result ／ 結果
```
build exit 0；typecheck exit 0
bun test: 305 pass, 0 fail（16 files）
check-comments: PASS（diff 與 baseline）
訂閱連結 top/bottom：390 亮 228/272、390 暗 225/269（視窗高 844）；1440 亮 225/269、1440 暗 224/268（視窗高 900）
四張截圖 main li = 10，第一篇 = 管理隨筆 #1：空降之後，我花兩週跟每個人 1 on 1；scrollWidth = 視窗寬，無水平捲動
10 篇台北日期：2026.10.30、10.20、08.18、05.23、05.03、04.06、02.01、01.01、2023.06.24、02.21；後 9 篇與舊檔相同
```

## When ／ 時間或 commit
2026-12-07 22:25 Asia/Taipei

## What was verified ／ 驗證項目（首頁日期改用台北時間）
首頁寫作區的日期原本直接截 UTC 字串，台北凌晨 0–8 點發的文會顯示成前一天。改用 `taipeiDate`，並加一個跨日的單元測試（16:30 UTC 顯示為隔天）。

## Command ／ 指令
`bun run build && bun run typecheck && bun test && bun scripts/check-comments.ts --diff origin/main`

## Result ／ 結果
build exit 0、typecheck exit 0、bun test 306 pass 0 fail、check-comments PASS (0 problems)。

## When ／ 時間或 commit
2026-12-07 22:21 Asia/Taipei
