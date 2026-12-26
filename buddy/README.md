# Buddy AI training pack (preview, honest status)

No generative model is trained or connected yet. This pack improves the deterministic Ask Buddy preview and prepares rights-cleared training/eval material for a future free-tier model.

- Roles: Study Tutor, Course Library Guide, Upload Assistant, Community Moderator, Alumni Mentor, Career Guide, Safety/Refusal, Bangla-English explainer (`prompts/`)
- Data: `data/synthetic-instructions.jsonl` — synthetic only, no real student/private/copyrighted data
- Eval: `eval/cases.json` (64 cases) + `eval/run-eval.cjs` — citation, refusal, unknown/abstention, read-only and university-isolation checks; report in `eval/latest-report.json`
- Shared core: `assets/buddy-core.js` used by the live Ask Buddy page and the eval, so scores test the shipped logic
- Run: `npm run test:buddy`
- 72h run ends 2026-12-30 05:29 Asia/Dhaka or user stop. Free services only, no external AI communication without direct order.
