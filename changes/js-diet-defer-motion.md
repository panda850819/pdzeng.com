# GSAP、ScrollTrigger、Lenis 改成 hydration 後載入

## 做了什麼

- `components/motion.tsx` 只留 effect 與 `lenis/dist/lenis.css`；GSAP、ScrollTrigger、Lenis 的程式搬到 `components/motion-runtime.ts`，在 effect 裡用 `import()` 載入。lerp、ticker 同步、簽名 reveal 的 timeline 與 ScrollTrigger 參數一字未改。
- 每頁初始 JS 少約 48.6KB gzip、少 2 個 chunk（例：`/about/` 237.3KB／11 → 188.7KB／9，含 38.5KB 的 `noModule` polyfill）。
- `tests/seo-canonical.test.js`：初始 JS 預算 260KB → 205KB，並要求初始 chunk 不含 `GreenSock`、`ScrollTrigger`、`lenis-smooth`。
- 延後載入帶來的兩個邊界（QA 修正第 1 輪）：runtime chunk 載入失敗時 `motion.tsx` 只吞 `ChunkLoadError`、留在原生捲動，其他錯誤照常丟出；`lib/scroll-lock.ts` 存「頁面捲動是否鎖住」，手機選單寫入、Lenis 建立當下就跟隨，所以選單在 runtime 到之前打開，Lenis 一建好就是停住的。
- verify-pdzeng 新增 `features/motion.md` 與 `journeys/motion.mjs`（terminal intro、延後載入、lenis 捲動、簽名 reveal、reduced-motion、runtime 載入失敗、選單先於 runtime 打開）。

## 為什麼

歸因後每頁初始 JS 裡站內可動的只剩 gsap 26.4KB＋ScrollTrigger 16.0KB＋lenis 5.0KB；其他是 Next runtime、React、react-dom。動畫都在 effect 裡才啟動，本來就不需要在 hydration 前下載。

## 不碰

頁面設計與文案、動畫效果與參數、`content/`、`workers/`、`wrangler.jsonc`、`.github/workflows/`、`components/analytics.tsx`、部署、密鑰。

## 之後要注意

新的 client 元件若直接 `import "gsap"`，GSAP 會回到每頁初始 JS，預算測試會擋；要用就走 `motion-runtime.ts` 或在 effect 裡 `import()`。
