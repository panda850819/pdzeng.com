# AI cost calculator

`/tools/ai-cost/` (AI 訂閱 vs API 成本計算機) compares ChatGPT and Claude subscription prices with API prices. The visitor picks a usage unit, a monthly count and a model. A live table then lists each plan of that model's vendor with its monthly price, the count above which it beats the API, and what the visitor's usage would save. The page also shows the update date, how the numbers are worked out, both price tables with source links, and five questions. Each question has its own page at `/tools/ai-cost/<slug>/`, with the question as the H1, the computed answer as the first paragraph, and the scenario's numbers in small tables. All numbers come from `content/ai-cost/prices.json`. Plan prices are the NT$ prices each official pricing page shows a visitor in Taiwan. API rates and Claude's API credits are in US$ and converted at the Bank of Taiwan rate in the file.

## Sub-features

- `calculator`: the 用量單位 radios, the 每月用量 number field and the 模型 select update the `role="status"` API summary and the plan table without a reload. Switching units resets the count to that unit's default. Each unit's `step` in `lib/ai-cost/usage.ts` sets the field: chats and sessions are whole numbers (`step="1"`, a decimal drops to the whole number below when the field loses focus), million tokens take decimals (`step="any"`).
- `break-even`: each paid plan row shows `每月超過 N <unit>`, where N is plan price ÷ API cost per unit, both in NT$. The unit's `step` decides the rounding: whole-number units floor N, million tokens show it with up to 2 decimals. Free plans show `—`. API credits appear as a separate line under the plan name and are never subtracted from the price.
- `verdict`: decided by the monthly price gap, not by the break-even. `訂閱省 NT$X` when the plan is cheaper, `API 省 NT$X` when the API is, `差不多` when they differ by less than NT$0.5. X is never negative.
- `price-tables`: every plan and model row links its official source in a new tab. The header shows `價格更新於 <latest checkedAt>`.
- `question-pages`: five pages from `lib/ai-cost/questions.ts`. Each answer is computed, so a price change rewrites it.
- `seo`: canonical URL, a per-page `opengraph-image` (PNG with the title in Traditional Chinese), WebApplication and FAQPage JSON-LD on the calculator, and a one-question FAQPage on each question page.

## How to get to it (user POV)

- The site has no nav entry yet. Open `/tools/ai-cost/` directly, or follow it from search, the sitemap or `llms.txt`.
- On the calculator, open a question in 常見問題 and click `看完整計算 →` to reach its page. The back link at the top of a question page returns to the calculator.

## Driving it with pdz

Preconditions:

- A live run with `$P doctor` all `ok`.

- **Calculator.** Click the `Claude Code／agent 工作階段` label in the `用量單位` group, fill the `每月用量` spinbutton with 60, and select `Claude Opus 5.6` in the `模型` combobox. The status line reads the 60-session cost, which is NT$3,904 at today's prices. The `tr[data-plan="claude-max"]` row reads `每月超過 49 次工作階段` and `訂閱省 NT$704`. At 40 sessions the same row reads `API 省 NT$597`. With 直接輸入百萬 token at 2.2, the `tr[data-plan="claude-pro"]` row reads `每月超過 2.37 百萬 token` and `API 省 NT$46`. The journey derives these numbers from `prices.json` itself, so a price update does not break it.
- **Layout.** At 1280 and 390, in light and dark, the page has no horizontal overflow. The wide tables scroll inside `.ai-table-wrap`.
- **Question pages.** Each page answers 200. The H1 equals the registry question, the first paragraph equals the computed answer, and the canonical is `https://pdzeng.com/tools/ai-cost/<slug>/`. `og:image` points at `<path>opengraph-image`, which serves `image/png`. Every `application/ld+json` block parses, and the FAQPage has one entry whose name is the H1 and whose text is the answer.
- **Proof.** Run `$P journey .claude/skills/verify-pdzeng/journeys/ai-cost.mjs`. It writes 18 PASS lines, captures `01-calc-default-1280-light`, `02-calc-{1280,390}-{light,dark}`, `03-question-1280-light` and `04-question-390-dark`, and ends with a step that asserts no console errors.

## Gotchas

- The OG images are extensionless files. `public/_headers` gives them `Content-Type: image/png`. A new image route under `/tools/` needs its own line there.
- The OG images render with a committed Noto Sans TC subset, `lib/ai-cost/og-font/noto-sans-tc-700.ttf`, cut to the characters in `chars.txt`. The build makes no network request for it. A new character in an OG title fails `tests/ai-cost-og-font.test.js` until `bun scripts/build-og-font.ts` rebuilds the subset.
- Checking `prices.json` against the official prices is `bun scripts/check-prices.ts` on the Mac mini (a Taiwan IP), not a manual read of the vendor pages. It exits 1 with a `FAIL <id> expected … actual …` line per difference. If you still read claude.com/pricing in a browser, wait until `[data-tax-included-note]` has text. The page renders USD first and swaps in NT$ only after its billing call returns, so an earlier read gets USD. The ChatGPT Pro 100, 200 and 500 prices are the `prolite`, `pro` and `promax` keys of `https://chatgpt.com/backend-anon/checkout_pricing_config/configs/TW`, so there is no need to open the upgrade dialog.
- The radios are visually hidden inside their labels. Click the label, as a user would, then assert `isChecked()` on the radio.
- Theme and viewport changes inside the journey use `page.emulateMedia` and `page.setViewportSize`, because every `open()` call wipes the feature's evidence folder. The body fades its colors over 200ms, so wait for `document.getAnimations()` to finish before a capture, or the shot catches the fade.
