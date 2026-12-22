# Verification records (closed)

This folder is history. Do not add records here. Since 2026-12-14, the evidence for a change goes in the `## Verification` section of its PR body.

Before that date, a PR that changed any non-doc path added `verifications/<pr-number>.md` or `verifications/<slug>.md`. A CI check named `verification-record` required the file. The check and its script are gone.

Each record has four headings, in English, Traditional Chinese, or both:

- `What was verified ／ 驗證項目`: the behavior that the PR changed, and how it was exercised.
- `Command ／ 指令`: the exact commands.
- `Result ／ 結果`: the key output lines.
- `When ／ 時間或 commit`: a timestamp with a timezone, or a commit SHA.
