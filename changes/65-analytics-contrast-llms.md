# GA4、Cloudflare Web Analytics、首頁對比、llms.txt 自動產生（#65）

## 做了什麼

- 分析：`components/analytics.tsx` 用 `next/script`（afterInteractive）在 root layout 載入 GA4 gtag（`G-ZV83MTE5NJ`）與 Cloudflare Web Analytics beacon，兩個公開值放 `lib/site-meta.ts` 的 `GA_MEASUREMENT_ID`、`CF_BEACON_TOKEN`。只在 `NODE_ENV=production` 渲染，`bun run dev` 沒有。不加 cookie 同意橫幅。
- 暗色 hero logo 小標籤：新 token `--mark-ring`（亮色 transparent、暗色 cream），`.chip img.mark` 加 1px 描邊。
- 隨口說來源膠囊 `.posts em` 文字改用 `--ink-soft`，亮色 4.47:1 → 6.58:1。
- `llms.txt`：刪掉手寫的 `public/llms.txt`，改由 `app/llms.txt/route.ts`（force-static）輸出 `lib/llms.ts` 的 `llmsTxt()`；Substack 段落由 `content/writing-sources.json` 依 `publishedAt` 由新到舊產生，其他段落逐字搬過去。目前輸出與改前逐位元相同。

## 為什麼

#65：開始收流量資料，修掉 #64 QA 留下的兩個對比問題，llms.txt 不再手寫漏文章。

## 不碰

頁面版面與文案、`site-meta` 標題描述與 JSON-LD、`wrangler.jsonc`、workflows、部署、Cloudflare 帳號設定、密鑰。
