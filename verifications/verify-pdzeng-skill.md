# Verification: verify-pdzeng 驗證 skill

## What was verified ／ 驗證項目
照 skill 自己的步驟，從空的 `.verify/` 跑一次完整流程：launch（含 `bun run build`），doctor，theme-toggle journey（點 `切換亮暗主題` → 亮色 → reload 仍亮 → 經 `主選單` 到 `/cv/` 仍亮 → 再點回暗），最後 stop。stop 後確認 wrangler 行程已結束、port 已釋放、`.verify/runs/` 清空，`.verify/evidence/` 仍在。

## Command ／ 指令
```bash
P=.claude/skills/verify-pdzeng/scripts/pdz
$P launch
$P doctor
$P journey .claude/skills/verify-pdzeng/journeys/theme-toggle.mjs
$P stop
kill -0 <pid>; lsof -nP -iTCP:<port> -sTCP:LISTEN; ls .verify/runs .verify/evidence/<run>/theme-toggle
```

## Result ／ 結果
```
ready RUN_ID=20261211-114737-66429 URL=http://127.0.0.1:57097
doctor: 6/6 ok（pid alive、port owned by this run、home serves build k_l3I_ryIbYqISPZM1aEb、/experience -> 301 https://pdzeng.com/cv/、snapshot matches repo build、evidence dir）
PASS 01 open /about/ with system dark and nothing stored :: {"theme":"(system)","bg":"oklch(0.24 0.017 120)"}
PASS 02 click 亮暗 -> light :: {"theme":"light","stored":"light","bg":"oklch(0.962 0.011 105)"}
PASS 03 reload keeps light (no flash back to dark) :: {"theme":"light","bg":"oklch(0.962 0.011 105)"}
PASS 04 navigate to /cv/ keeps light :: {"url":"http://127.0.0.1:57097/cv/","theme":"light"}
PASS 05 click again -> dark :: {"stored":"dark"}
console-errors.txt: 0 bytes
stop: pid gone、port 57097 free、.verify/runs 空；evidence 8 個檔案仍在
```

## When ／ 時間或 commit
2026-12-11 11:47 Asia/Taipei（base 1cb0ff8）
