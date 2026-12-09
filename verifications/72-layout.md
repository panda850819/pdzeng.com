# Verification: 版面基礎（#72）

## What was verified ／ 驗證項目
1440×900 下 10 個頂層頁（/、/work/、/projects/、/writing/、/substack/、/about/、/now/、/cv/、/uses/、/work/tonx-ops-from-zero/）的外層容器內容左緣與 H1 左緣；H1 的 letter-spacing 與行高比；首頁 `#main-content` 內有框線的元素數。線上站（https://pdzeng.com）為改動前，本機 `out/` 為改動後。390×844 前後截圖存在 `docs/qa/72-layout/`。

## Command ／ 指令
```bash
bun install --frozen-lockfile
bun run build
bun run typecheck
bun test
bun scripts/check-comments.ts --diff origin/main
bun scripts/check-comments.ts --baseline .comment-baseline --base origin/main
python3 -m http.server 3172 --bind 127.0.0.1 -d out
ego-browser nodejs < measure.mjs   # 1440×900，getBoundingClientRect 與 getComputedStyle
ego-browser nodejs < shots.mjs     # 390×844 截圖，線上與本機
```

## Result ／ 結果
```
typecheck exit 0；build OK；bun test 306 pass, 0 fail（16 files）
check-comments --diff PASS (0 problems)；--baseline PASS (0 problems)

H1 左緣 px（前 → 後）
/ 118→118  /work/ 232→118  /projects/ 232→118  /writing/ 360→118  /substack/ 360→118
/about/ 360→118  /now/ 360→118  /cv/ 360→118  /uses/ 168→118  /work/tonx-ops-from-zero/ 360→118
外層容器寬：前 768／1024／1152／1320 四種 → 後全部 1320

中文 H1 letter-spacing：/writing/ /substack/ /about/ /work/tonx… -0.792px → normal；首頁 hero -0.3px → normal
英文 H1（Work、Projects、Now、Panda Zeng、Uses）維持 -0.792px
text-4xl H1 行高比 1.111 → 1.278；中文頁 H1 1.75 不變

首頁 #main-content 有框線元素：20 → 7（拿掉 ul.rows 上框 2、li 下框 11）；整頁 body：24 → 11
```

## When ／ 時間或 commit
2026-12-09 Asia/Taipei，基於 e10ccf7
