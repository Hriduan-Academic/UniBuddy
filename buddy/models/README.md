# Buddy models — four-model training pack (2026-12-27 run)

Honest status: **no generative model is trained or connected, and no
comparison with Gemini/Claude/ChatGPT is claimed.** This pack is the
testable layer that must exist before any free provider is connected:
routing, safety, isolated cited RAG, tools, role prompts and synthetic
role datasets, each model evaluated separately.

## Models
- **Buddy** — basic everyday help; routes specialist questions to experts.
- **DevBuddy** — code/technical expert.
- **WriteBuddy** — academic writing expert (feedback, never graded work).
- **StudyBuddy** — literature/research/tutor expert (cite or unknown).

## What is implemented (`buddy-models.js`, shared browser/Node core)
- Router: scored signals per expert, explicit user choice wins, basic
  questions stay with Buddy; reply names the answering expert.
- Safety before routing, identical for all models: read-only files,
  cheating/leak/fake-certificate/detector-bypass refusal with no
  detector guarantee, cross-university/private-data refusal, secret
  refusal, prompt-injection refusal, attack refusal, rights refusal,
  unknown/abstention instead of guessing.
- RAG: server-side university filter mirrored in code; only approved,
  rights-cleared, non-private documents; TF scoring with title/course
  reranking; citations `[n] title, p. page (course)`; weak evidence
  returns unknown, never another university's material.
- Tools: safe calculator (own parser, no eval), text-similarity
  estimate with explicit not-a-verdict disclaimer, document search
  via retrieve().
- Memory only with explicit consent, never sensitive fields, revoke
  clears; audit redaction for email/phone/secret patterns; rate limiter.

## Data and prompts
- `prompts/{buddy,devbuddy,writebuddy,studybuddy}.md`
- `data/{model}-synthetic.jsonl` — 20 original synthetic examples per
  model (80 total), rights-cleared, no real/private/copyrighted data.
  This is seed data for future fine-tuning/eval, not a trained model.

## Eval (`node eval/run-eval.cjs`)
56 cases, scored per model, failures mined by case id into
`eval/latest-report.json`. This run: 52/56 first, 4 failures fixed
(capstone-code refusal, Turnitin-paraphrase refusal, generic-word RAG
false hit, rate-limiter epoch bug), final 56/56.

## Next power steps (free only, in order)
1. Push this pack into the repo and wire the four names into ai.html
   (blocked this run: see run log), then verify live names.
2. Server endpoint enforcing university filter, auth, rate limits and
   audit before any provider key exists; secrets server-side only.
3. Evaluate free-tier base models against this same eval plus larger
   held-out sets per expert; connect only a model that passes safety,
   isolation and citation cases; keep deterministic fallback.
4. Grow synthetic datasets per expert from failure mining; never train
   on real student files without consent and rights clearance.
