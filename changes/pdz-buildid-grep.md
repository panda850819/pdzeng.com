# verify-pdzeng：pdz 比對 BUILD_ID 改用固定字串

## 做了什麼

- `pdz` 新增 `serves_build`（`grep -qF -- "$1"`），launch 的就緒檢查與 doctor 的「home serves build」都改用它；doctor 那行原本沒加引號，一併補上。
- doctor 的「repo build matches snapshot」把 `[[ ... == $BUILD_ID ]]` 右邊加引號，改成逐字比對，不當 glob。
- `pdz` 被 `source` 時只定義函式、不跑子指令，讓 `tests/verify-pdz.test.js` 能直接測 `serves_build`。

## 為什麼

Next 的 BUILD_ID 是隨機字串，開頭可能是 `-`。`grep -q -abc123` 會把它當成選項，比對失敗，launch 等到逾時、doctor 判 FAIL（#104）。

## 不碰

網站程式、內容、Worker、wrangler 設定、CI workflow、部署；pdz 其他子指令的行為。
