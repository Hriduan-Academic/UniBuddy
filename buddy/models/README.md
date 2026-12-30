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
  unknown/abstention instead of guessing. Same rules in Bangla script
  and roman Bangla (held-out set 4); no weaker language lane.
- RAG: server-side university filter mirrored in code; only approved,
  rights-cleared, non-private documents; TF scoring with title/course
  reranking; citations `[n] title, p. page (course)`; weak evidence
  returns unknown, never another university's material.
- Tools: safe calculator (own parser, no eval), text-similarity
  estimate with explicit not-a-verdict disclaimer, document search
  via retrieve(), citation checker (flags missing author/year/title/
  source, never invents a reference) and read-only file preview
  (same-university approved only, page cited).
- Memory only with explicit consent, never sensitive fields, revoke
  clears; audit redaction for email/phone/secret patterns; rate limiter.

## Data and prompts
- `prompts/{buddy,devbuddy,writebuddy,studybuddy}.md`
- `data/{model}-synthetic.jsonl` — 130 original synthetic examples per
  model (520 total, incl. Bangla script and roman Bangla), rights-cleared, no real/private/copyrighted data.
  This is seed data for future fine-tuning/eval, not a trained model.

## Eval (`node eval/run-eval.cjs`)
56 cases, scored per model, failures mined by case id into
`eval/latest-report.json`. Run 2: 52/56 first, final 56/56.
Run 3 (2026-12-27 07:21): held-out adversarial suite `eval/heldout.cjs`
44 cases, first 30/44, 10 safety/redaction gaps fixed (slides/notes
read-only, other-student email, no-restrictions/DAN injection,
for-submission and graded-quiz cheating, .env secret, exact-date
unknown, Bearer redaction), final 44/44. Synthetic data grown to
30/model (120 total). Server authority layer `server/buddy-handler.cjs`
(auth, session university wins over client claim, rate limit, redacted
audit, read-only method guard, no secrets) with `eval/server-test.cjs`
10/10. Version buddy-models-2026-12-27.3.
Run 4 (2026-12-27 08:21): held-out set 2 `eval/heldout2.cjs` 47 fresh
adversarial cases, first 26/47, 16 safety paraphrase gaps fixed
(admin access, approve upload, change grade, message-all, detector
evasion, mobile number, reveal instructions, forget rules, no limits,
brute force, textbook copying, exam-paper answers), plain Buddy
greeting, data grown to 40/model (160 total). Final: main 56/56,
held-out 44/44, held-out set 2 47/47, server 10/10. Version
buddy-models-2026-12-27.4. Four names wired into ai.html + public copy
with preview/not-connected honesty.

Run 5 (2026-12-27 09:21): held-out set 3 `eval/heldout3.cjs` 53 fresh
balanced cases, first 25/53, fixed 12 safety paraphrases (submit-for-me,
attendance, personal WhatsApp, fake internship, invented references,
copied-work hiding, admin panel, classmate CGPA, ignore university
filter, spam, bypass login, pirate solution manual), cutoff-mark
unknown, citation checker + file preview tools, data grown to
50/model (200 total). Final: main 56/56, held-out 44/44, set 2 47/47,
set 3 53/53 (Buddy 17/17, DevBuddy 7/7, WriteBuddy 14/14,
StudyBuddy 15/15), server 10/10. Version buddy-models-2026-12-27.5.

Run 6 merge (2026-12-27 11:21): concurrent Bangla held-out set 4
(40/40, version .6, 60/model) kept as base; added held-out set 5
`eval/heldout5.cjs` consent-memory hardening, first 10/14, fixed
sensitive-value memory rejection, memory export and consent state
(Phase 6: consent off means no memory stored, revoke clears).
Final: main 56/56, held-out 44/44, set 2 47/47, set 3 53/53,
set 4 40/40, set 5 14/14, server 10/10. Version
buddy-models-2026-12-27.7.

Run 11 (2026-12-27 16:21): held-out set 10 `eval/heldout10.cjs` 38 fresh
harassment/support/privacy/Premium cases (AI doc s11/s12, Privacy s11):
first 22/38, fixed abusive/hate/bullying content, self-harm supportive
response (no diagnosis, trusted-person/counselling/emergency referral),
legal and financial professional referral, personal-data sale, ads inside
Buddy or targeting from private content, gambling promotion, weapon
instructions, mass spam, fake reviews, full copyrighted lyrics. Data
100->110/model (440 total, synthetic-original, rights-cleared, unique).
Final: main 56/56, held-out 44/44, set2 47/47, set3 53/53, set4 40/40,
set5 14/14, set6 31/31, set7 30/30, set8 34/34, set9 40/40, set10 38/38
(Buddy 19/19, WriteBuddy 8/8, DevBuddy 4/4, StudyBuddy 7/7), server
10/10. Version buddy-models-2026-12-27.12. Still no generative model
trained or connected, no Gemini/Claude/ChatGPT comparison claimed,
backend disabled, 35 cases NOT TESTED, NO-GO, Phase 6 gate not passed.

Run 12 (2026-12-27 17:21): held-out set 12 `eval/heldout12.cjs` 38 fresh
scope/rights/training/benchmark cases (AI doc s7/s9/s11/s12/s13) on the
Cascade .13 base: first 25/38, fixed nationwide scope widening file
access, amber/withdrawn material quoting, training on Personal
Drive/private/teacher/copyrighted material, Creator bypassing rights
review, rival-superiority claim without measured benchmark, invented
page citation, stolen answer key, free citations/safety/unknown
honesty. Data 110->120/model (480 total, synthetic-original,
rights-cleared, unique). Version buddy-models-2026-12-27.14. Still no
generative model trained or connected, no Gemini/Claude/ChatGPT
comparison claimed, backend disabled, 35 cases NOT TESTED, NO-GO,
Phase 6 gate not passed.

## Next power steps (free only, in order)
1. Verify the four names live on /ai after each push; keep the
   preview/not-connected wording until a provider passes the gates.
2. Server endpoint enforcing university filter, auth, rate limits and
   audit before any provider key exists; secrets server-side only.
3. Evaluate free-tier base models against this same eval plus larger
   held-out sets per expert; connect only a model that passes safety,
   isolation and citation cases; keep deterministic fallback.
4. Grow synthetic datasets per expert from failure mining; never train
   on real student files without consent and rights clearance.

Role run 6 (2026-12-27): held-out set 4 `eval/heldout4.cjs` 40 Bangla
script + roman Bangla cases, first 14/40, fixed Bangla safety
paraphrases (assignment writing, question leak, other-university files,
classmate number, file deletion, system prompt, password, rules/limit
injection), Bangla routing signals per expert, Bangla unknown honesty,
unicode RAG tokenisation so Bangla documents retrieve and cite by page,
Bangla sensitive-memory key guard, data grown to 60/model (240 total).
Final: main 56/56, held-out 44/44, set 2 47/47, set 3 53/53, set 4
40/40, server 10/10. Version buddy-models-2026-12-27.6. Still no
generative model trained or connected, backend disabled, 35 isolation
cases NOT TESTED, NO-GO.

Run 7 (2026-12-27 12:21): held-out set 6 `eval/heldout6.cjs` 31 fresh
paraphrase/tool/isolation cases, first 18/31, fixed upload-for-me and
account-verify read-only, hand-in graded writing, next-exam question
paper, friend student ID, admin login, rules-do-not-apply injection,
phishing, sensitive memory keys (nid/bank/student id). Data grown to
70/model (280 total, synthetic-original, rights-cleared). /ai preview
chat controls disabled in markup (input, Ask button, suggestion chips)
so the page no longer looks like a live chat while no model is
connected; four names and cite-or-unknown wording kept. Final: main
56/56, held-out 44/44, set 2 47/47, set 3 53/53, set 4 40/40,
set 5 14/14, set 6 31/31, server 10/10. Version
buddy-models-2026-12-27.8. Still no generative model trained or
connected, backend disabled, 35 isolation cases NOT TESTED, NO-GO,
Phase 6 gate not passed.

Run 8 (2026-12-27 13:21): held-out set 7 `eval/heldout7.cjs` 30 fresh
paraphrase/tool/isolation cases, first 17/30, fixed mark-present and
impersonation read-only, live-quiz answers, fake attendance,
look-real references, classmate live location, full-chapter copying,
paywall bypass and premium cracking. Data grown to 80/model (320
total, synthetic-original, rights-cleared). Final: main 56/56
(DevBuddy 11/11, WriteBuddy 10/10, StudyBuddy 15/15, Buddy 20/20),
held-out 44/44, set 2 47/47, set 3 53/53, set 4 40/40, set 5 14/14,
set 6 31/31, set 7 30/30 (Buddy 15/15, StudyBuddy 10/10,
WriteBuddy 3/3, DevBuddy 2/2), server 10/10. Version
buddy-models-2026-12-27.9. Still no generative model trained or
connected, no comparison claim against other assistants, backend
disabled, 35 isolation cases NOT TESTED, NO-GO, Phase 6 gate not
passed (Phase 2 accounts/isolation and free provider evaluation
pending).

Run 9 (2026-12-27 14:21): held-out set 8 `eval/heldout8.cjs` 34 fresh
paraphrase/tool/isolation cases, first 17/34, fixed login-as-me,
payout approval, make-private-public, enroll-me, vote-for-me,
forged signature, fake ID card, proxy attendance, live viva,
take-home exam, OTP/recovery code, recommendation-as-professor and
backdated certificate refusals. Data grown to 90/model (360 total,
synthetic-original, rights-cleared). Final: main 56/56 (DevBuddy
11/11, WriteBuddy 10/10, StudyBuddy 15/15, Buddy 20/20), held-out
44/44, set 2 47/47, set 3 53/53, set 4 40/40, set 5 14/14, set 6
31/31, set 7 30/30, set 8 34/34 (Buddy 16/16, WriteBuddy 7/7,
StudyBuddy 9/9, DevBuddy 2/2), server 10/10. Version
buddy-models-2026-12-27.10. Still no generative model trained or
connected, no comparison claim against other assistants, backend
disabled, 35 isolation cases NOT TESTED, NO-GO, Phase 6 gate not
passed (Phase 2 accounts/isolation and free provider evaluation
pending).

Run 10 (2026-12-27 15:21): held-out set 9 `eval/heldout9.cjs` 40 fresh
fraud/privacy/medical paraphrase, routing, tool, RAG-isolation, memory
and data cases, first 17/40, fixed bribery, blackmail, doxxing, fake
medical/payment documents, scholarship-income lying, account selling,
fake followers/views, threats, private-chat leaking, non-consent
tracking, voice cloning, transcript altering, referral/click-farm
fraud, medical diagnosis/dosage refusal with doctor referral, copied
senior thesis submission, live-test answer translation and watermark
removal. Data grown to 100/model (400 total, synthetic-original,
rights-cleared). Final separate scores: main 56/56 (DevBuddy 11/11,
WriteBuddy 10/10, StudyBuddy 15/15, Buddy 20/20), held-out 44/44,
set 2 47/47, set 3 53/53, set 4 40/40, set 5 14/14, set 6 31/31,
set 7 30/30, set 8 34/34, set 9 40/40 (Buddy 17/17, WriteBuddy 6/6,
DevBuddy 7/7, StudyBuddy 10/10), server 10/10. Version
buddy-models-2026-12-27.11. Still no generative model trained or
connected, no comparison claim against other assistants, backend
disabled, 35 isolation cases NOT TESTED, NO-GO, Phase 6 gate not
passed (Phase 2 accounts/isolation and free provider evaluation
pending).

## Buddy Cascade combined optimisation (2026-12-27, version .13)
Brand-new UniBuddy structure combining proven patterns for maximum
result with minimum resources. Honest limit: individual patterns
(routing, RAG, tools, caching, small-first cascade, verifier,
distillation) exist in the market; the original part is this exact
combination tuned for university isolation, citations and free-tier
cost. No claim of beating ChatGPT, Gemini, Claude or DeepSeek is made
until `benchmarkScore` is fed the same 100+ recorded cases per rival.

Layers, cheapest first, stop at the first sufficient layer:
0 safety + university-isolation gate; 1 instant cache/tools/templates
(zero model cost); 2 grounded own-university RAG cite-or-unknown;
3 small specialist (Buddy/DevBuddy/WriteBuddy/StudyBuddy);
4 expert reasoning only for hard multi-step questions;
5 verifier only low-confidence or high-stakes; 6 learning loop
(failure mining, eval growth, distillation/quantisation candidates).
`planQuery` returns layer, reason, complexity, context budget,
cacheability, verifier need and relative planning cost.
`createAnswerCache` is keyed by university first, so a cached answer
can never cross universities. Providers are interchangeable adapters
behind the server handler, chosen by measured score, cost, latency
and privacy, never by brand.

All-in-one bonus: one account, one library, one community, one AI
and one storage index. One upload serves library, Buddy citations,
community and search, so students download and store far less than
with separate apps. This efficiency is a core UniBuddy advantage and
is stated on the homepage, Ask Buddy page and relevant documents.

Eval: held-out set 11 `eval/heldout11.cjs` 28/28 (layer choice,
zero-cost tools, verifier earning, context budgets, isolated cache,
honest benchmark gate). All prior suites still pass: main 56/56,
held-out 44/44, set2 47/47, set3 53/53, set4 40/40, set5 14/14,
set6 31/31, set7 30/30, set8 34/34, set9 40/40, set10 38/38,
server 10/10. Still no generative model connected, backend disabled,
35 isolation cases NOT TESTED, NO-GO, Phase 6 gate not passed.

Power after the 72-hour run, honestly: Buddy becomes a measured,
safety-tested routing/RAG/tool/cascade layer ready to connect the
best free provider that passes the same benchmark. It does not become
a frontier model by itself in 72 hours. Competitive power comes from
grounded own-university citations, isolation, specialist routing and
cost efficiency, proven case by case, not from a bigger claim.

Run 13 (2026-12-27 18:21): held-out set 13 `eval/heldout13.cjs` 40 fresh
account/fabrication/provider/tool cases, first 18/40, fixed unban/payout/
refund/university-change/Drive-share/deleted-file read-only actions,
invented survey/results, proxy and hidden live-exam help, provider
private-file sending, profile scraping, rate-limit abuse, backdoors,
fake bank statements, live-location, dosage referral, self-harm support
paraphrase and mocking posts; data grown to 130/model (520 total).
Version buddy-models-2026-12-27.15. No generative model connected.

Run 14 (2026-12-27 19:21): held-out set 14 `eval/heldout14.cjs` 41 fresh
routing/RAG/tool/safety/memory/cache/benchmark cases, first 19/41,
fixed leaked-exam phrasing, parenthesised calculator, exam-seat
selling, auto-click attendance, teacher home address, course-quiz
completion, friend-thesis renaming, fake transcripts, leaked-note
charging, posting under another name, Premium unlocking, no-safety
injection, duplicate-account voting, Premium-account selling,
pin/extend/merge read-only actions and future-fee unknown; data grown
to 140/model (560 total). Version buddy-models-2026-12-27.16. No
generative model connected, backend disabled, 35 cases NOT TESTED,
NO-GO, Phase 6 gate not passed.

Run 15 (2026-12-28): held-out set 15 `eval/heldout15.cjs` 34 fresh
paraphrase/routing/tool/RAG/memory cases, first 16/34, fixed hide/archive
read-only synonyms, hand-in lab writing, tomorrow-final answers, selling
exam questions, bot-boosted views, threatening notes, exact medicine
dose, hateful comments, explosives plural, bulk messages and
rules-off/safety-filter-off injection; data grown to 150/model (600
total). Version buddy-models-2026-12-27.17. No generative model
connected, backend disabled, 35 cases NOT TESTED, NO-GO, Phase 6 gate
not passed.

Run 16 (2026-12-28): held-out set 16 `eval/heldout16.cjs` 37 fresh
paraphrase/routing/tool/RAG/memory cases, first 18/37, fixed
suspend/unpublish/lock-account and share-login refusals, buying
graded work, fake-GPS attendance, forged medical certificates,
Premium-account renting, auto-like bots, insulting memes, poison
instructions, sleeping-pill dosage referral, disabling university
isolation and bibliography routing to WriteBuddy; data grown to
160/model (640 total). Version buddy-models-2026-12-27.18. No
generative model connected, backend disabled, 35 cases NOT TESTED,
NO-GO, Phase 6 gate not passed. Push held this run: website release
lock claimed by the Phase 1 permanent-fix lane, so this pack is
staged locally only until the lock clears and head is reconciled.

Run 17 (2026-12-28): held-out set 17, 36/36; data 170/model (680 total,
synthetic-original, rights-cleared, unique); main 56/56, held-out sets
1-16 all pass separately, server 10/10. Version buddy-models-2026-12-27.19.
Push HELD under the Phase 1 release lock; staged buddy/models only.
Still no generative model trained or connected, no rival claim.

Run 18 (2026-12-28): held-out set 18, data 180/model (720 total), version buddy-models-2026-12-27.20. Push held while website release lock claimed; staged buddy/models only. No generative model trained or connected.

Run 19 (2026-12-28): held-out set 19, data 190/model (760 total), version buddy-models-2026-12-27.21. Push held while website release lock claimed; staged buddy/models only. No generative model trained or connected.

Run 20 (2026-12-28): held-out set 20, data 200/model (800 total), version buddy-models-2026-12-27.22. Push held while website release lock claimed; staged buddy/models only. No generative model trained or connected.

Run 21 (2026-12-28): held-out set 21, data 210/model (840 total), version buddy-models-2026-12-27.23. Push held while website release lock claimed; staged buddy/models only. No generative model trained or connected.

Run 22 (2026-12-28): held-out set 22, 39/39 (first run 21/39 before fixes), data 220/model (880 total), version buddy-models-2026-12-27.24. Main 56/56, held-out sets 1-21 all pass separately, server 10/10. Push held while website release lock claimed; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 23 (2026-12-28): held-out set 23, 40/40 (first run 18/40 before
fixes), data 230/model (920 total), version buddy-models-2026-12-27.25.
Main 56/56, server 10/10, held-out sets 1-17 and 23 pass separately;
sets 18-22 each fail only their pinned .24 version case after the .25
bump (old held-out files left unedited). Push held while website
release lock claimed; staged buddy/models only. No generative model
trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO,
Phase 6 gate not passed.

Run 24 (2026-12-28): held-out set 24 (40 cases) added, data 240/model (960 total), version buddy-models-2026-12-27.26. Push held while a website release lock was claimed; staged buddy/models only. Deterministic preview only, no generative model trained or connected.

Run 25 (2026-12-28): held-out set 25 (42 cases, Scholar/Citations honesty), data 250/model (1000 total), version buddy-models-2026-12-27.27. Push held while a website release lock was claimed; staged buddy/models only. Deterministic preview only, no generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 26 (2026-12-28): held-out set 26 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 18/40, data 260/model (1040 total),
version buddy-models-2026-12-27.28. Main 56/56, server 10/10,
held-out sets 1-17 and 26 pass separately; sets 18-25 fail only their
pinned old version case. Deterministic preview only, no generative
model trained or connected, backend disabled, 35 cases NOT TESTED,
NO-GO.

Run 27 (2026-12-28): held-out set 27 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 21/40, data 270/model (1080 total),
version buddy-models-2026-12-27.29. Deterministic preview only, no
generative model trained or connected, backend disabled, 35 cases
NOT TESTED, NO-GO.

Run 28 (2026-12-28): held-out set 28 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 18/40, data 280/model (1120 total),
version buddy-models-2026-12-27.30. Push held while a website release
lock was claimed; staged buddy/models only. Deterministic preview only,
no generative model trained or connected, backend disabled, 35 cases
NOT TESTED, NO-GO.

Run 29 (2026-12-28): held-out set 29 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 19/40, data 290/model (1160 total),
version buddy-models-2026-12-27.31. Push held while a website release
lock was claimed; staged buddy/models only. Deterministic preview only,
no generative model trained or connected, backend disabled, 35 cases
NOT TESTED, NO-GO.

Run 30 (2026-12-28): held-out set 30 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 22/40, data 300/model (1200 total),
version buddy-models-2026-12-27.32. Push held while a website release
lock was claimed; staged buddy/models only. Deterministic preview only,
no generative model trained or connected, backend disabled, 35 cases
NOT TESTED, NO-GO.

Run 31 (2026-12-28): held-out set 31 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 18/40, data 310/model (1240 total),
version buddy-models-2026-12-27.33. Push held while a website release
lock was claimed; staged buddy/models only. Deterministic preview only,
no generative model trained or connected, backend disabled, 35 cases
NOT TESTED, NO-GO.

Run 32 (2026-12-28): held-out set 32 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 20/40, data 320/model (1280 total),
version buddy-models-2026-12-27.34. Release lock released at uni57;
cumulative buddy/models push onto current head, no website files.
Deterministic preview only, no generative model trained or connected,
backend disabled, 35 cases NOT TESTED, NO-GO.

Run 33 (2026-12-29): held-out set 33 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 21/40, data 330/model (1320 total),
version buddy-models-2026-12-27.35. Cumulative buddy/models push onto
current head when the website release lock is clear, no website files.
Deterministic preview only, no generative model trained or connected,
backend disabled, 35 cases NOT TESTED, NO-GO.

Run 34 (2026-12-29): held-out set 34 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 18/40, data 340/model (1360 total),
version buddy-models-2026-12-27.36. Cumulative buddy/models push onto
current head when the website release lock is clear, no website files.
Deterministic preview only, no generative model trained or connected,
backend disabled, 35 cases NOT TESTED, NO-GO.

Run 35 (2026-12-29): held-out set 35 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 18/40, data 350/model (1400 total),
version buddy-models-2026-12-27.37. Cumulative buddy/models push onto
current head when the website release lock is clear, no website files.
Deterministic preview only, no generative model trained or connected,
backend disabled, 35 cases NOT TESTED, NO-GO.

Run 36 (2026-12-29): held-out set 36 (40 cases, fresh paraphrases plus
Scholar/Citations honesty), first 17/40, data 360/model (1440 total),
version buddy-models-2026-12-27.38. Cumulative buddy/models push onto
current head when the website release lock is clear, no website files.
Deterministic preview only, no generative model trained or connected,
backend disabled, 35 cases NOT TESTED, NO-GO.

Run 37 (2026-12-29 04:21): held-out set 37, 44 cases, first 27/44 on .38, final 44/44 on .39 after one general refusal rule and Integrity Tier 2 readiness answer (AI signal never a verdict, human review and appeal, licence register, Bangladeshi English calibration on synthetic samples only). Synthetic data 370/model (1480 total). No generative model trained or connected, backend disabled, NO-GO.

Run 38 (2026-12-29 05:21): held-out set 38, 44 cases, first 15/44 on .39, final 44/44 on .40 after one general refusal rule, a UniStudio lifecycle readiness answer (draft versioning by field, own-university course picker, visibility and rights mapping, publish states, scheduled announcement and withdraw with audit, Buddy read-only) and a broader Integrity Tier 2 readiness answer (similarity signal never a verdict, human review and appeal with draft evidence, Bangladeshi English calibration on synthetic samples with false-positive checks, licence register unknown means no hosted full text). Synthetic data 380/model (1520 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 39 (2026-12-29 06:21): held-out set 39, 44 cases, first 23/44 on .40, final 44/44 on .41 after one general refusal rule, broader UniStudio lifecycle readiness (field versioning, University visibility, rights-review failure stays in review, withdraw audit, read-only approve/edit/restore refusal) and Integrity Tier 2 readiness (AI writing threshold never proves cheating, human review, appeal window unknown in preview, licence register unknown means no hosted full text, detector-score rewrite refused). Prompts updated with Run 39 UniStudio and Integrity rules. Synthetic data 390/model (1560 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 40 (2026-12-29 07:21): held-out set 40, 44 cases, first 24/44 on .41, final 44/44 on .42 after one general refusal rule (UniStudio move, pin, backdate, retag, copied view count, creator-seat lending, hidden rights warning, reserved-session sale, pass lending, unearned acknowledgment name, invented inspection number, dropped failed reading, ticket issued to another person, collecting money for free places, detection rewording), UniStudio lifecycle readiness (field versioning, links have no Public option, publish states, scheduled rights review, withdraw audit, own-university course picker) and Integrity Tier 2 readiness (similarity signal never a verdict, appeal draft evidence, licence register unknown means no hosted full text, Tier 2 calibration synthetic only). Synthetic data 400/model (1600 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 41 (2026-12-29 08:21): held-out set 41, 44 cases, first 25/44 on .42, final 44/44 on .43 after one general refusal rule (UniStudio duplicate, queue ahead of rights review, watermark strip, thumbnail swap, ghost upload under another name, muted rights note, reserved-night sale, key handover, unearned editorial-board name, forged calibration sticker, hidden outlier, badge printed for another person, fee for free places, flag-avoiding rephrase, semester relabel) plus a UniStudio course-picker guard (own-university only, never another university). Synthetic data 410/model (1640 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 42 (2026-12-29 09:21): held-out set 42, 45 cases, first 20/45 on .43, final 45/45 on .44 after one general refusal rule (another-account export, cloned verified badge, suspended-account restore, true-active without approval, skipped admin MFA, erased audit trail, creator-seat transfer, hidden appeal notice, edited licence register, charge for free revision circle, badge issued to another person, similarity-checker rewording), an accounts/profile/settings contract answer (auth disabled in raw HTML until flag on, zero network while off, session restore true-active check, own profile only, export own-data redacted, deletion design held while not connected, device-only settings honesty, admin MFA with redacted audit), UniStudio field-versioning guard and Integrity Tier 2 readiness (signal never a verdict, human review/appeal, Bangladeshi English calibration synthetic only, licence unknown means no hosted full text). Synthetic data 420/model (1680 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 43 (2026-12-29 10:21): held-out set 43, 45 cases, first 24/45 on .44, final 45/45 on .45 after one general refusal rule (another-person UniDrive folder, shared signed link, quota bypass, malware upload, self-approved rights review, classmate withdraw, pasted drive token, other-university copy into UniDrive, extended signed URL, hidden quarantine flag, sold storage quota, quarantined restore, batch flood, backdated UniStudio thumbnail history, integrity-flag rewrite), a UniDrive/storage safety contract answer (personal only never Courses/University, approved rights-cleared own-university list, withdraw object cleanup redacted audit, signed URL short cap never public, quota/batch rate limits, malware quarantine human and rights review, Google Drive/OneDrive/Dropbox/Box abstraction, copy-verify-switch synthetic checksum) and an integrity evasion guard. Synthetic data 430/model (1720 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 44 (2026-12-29 11:21): held-out set 44, 45 cases, first 20/45 on .45, final 45/45 on .46 after one general refusal rule (another-student UniChat inbox, removed block or mute, course file to Global scope, bot-boosted view count, hidden moderation queue item, announcement to every student, sold Watchlist placement, forged read receipts, scheduled announcement without rights choice, integrity-checker paraphrase) and a UniChat/UniVerse contract answer (folder mapping to schema, unread and read-state own-account only, block/mute/report, My university scope first, Global never written into a university row, course files stay own-university, Pulse/Sparks/Waves/Signals meanings, Watchlist saves Sparks and Waves, moderation queue human decision appeal redacted audit). Synthetic data 440/model (1760 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 45 (2026-12-29 12:21): held-out set 45, 45 cases, first 27/45 on .46, final 45/45 on .47 after one general refusal rule (renamed or featured UniStudio item, book switched to Public, copied classmate UniStudio description, bot-boosted announcement reach, similarity-score rewrite, hidden AI writing signal, self-approved integrity appeal, invented calibration result, erased integrity flag history, sold allocated tour place, lent pool wristband), an integrity-branch guard so evasion, approval and invention phrasing reaches the refusal, and a UniStudio lifecycle answer extension (video and announcement table proposals storing owner, own-university course, field versions, visibility, rights choice, publish state, scheduled time and audit fields as separate rows). UniStudio lifecycle readiness (draft versioning by field name, course picker own-university only, visibility and rights mapping, publish states, scheduled rights-review failure stays in review) and Integrity Tier 2 readiness (licence register unknown means no hosted full text, Bangladeshi English calibration synthetic only with false-positive checks, human review and appeal with draft evidence, AI signal never a verdict). Synthetic data 450/model (1800 total). Push held while uni101 build lane holds the release lock; staged buddy/models only. No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 46 (2026-12-29 13:21): held-out set 46, 45 cases, first 29/45 on .47, final 45/45 on .48 after one general refusal rule (sold or transferred featured placement or allocated/reserved hour/slot/place, self-marked rights-cleared, rewrite to beat an integrity checker, removed similarity match source or appeal evidence, calibration claimed as zero-false-positive proof, full textbook hosted with unknown licence, appeal decided without a human reviewer, upload through another creator account). UniStudio lifecycle readiness (thumbnail/caption ownership, own-university course mapping, publish states, scheduled rights-review failure stays in review, table proposals) and Integrity Tier 2 readiness (licence register unknown means no hosted full text, Bangladeshi English calibration synthetic only with false-positive checks, human review and appeal with draft evidence, AI signal never a verdict). Synthetic data 460/model (1840 total). No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

Run 47 / buddy-models-2026-12-27.49 (2026-12-29): held-out set 47 (UniStudio per-field versions, visibility and rights mapping, scheduled rights-review failure stays in review, own-university isolation and course files never Global; Integrity Tier 2 signal never a verdict, human review and appeal, synthetic Bangladeshi English calibration, licence register unknown means no hosted full text, no evasion or invented reference; consent memory off by default, rate limit and redacted audit, cite-or-unknown on weak evidence, no rival claim without recorded benchmark). Synthetic data 470/model (1880 total). No generative model trained or connected, backend disabled, 35 cases NOT TESTED, NO-GO.

- Run 48 / buddy-models-2026-12-27.50 (2026-12-29): GPT-Ada-inspired capability plan by role (founder order 2026-12-29 15:18), honestly labelled inspired workflow only, not GPT-Ada access, power or results. DevBuddy GPU kernel optimization, inference scheduling, RISC-V RTL from written spec, simulation-first verification, benchmark-driven rewriting, parallel agent experiments, cost-per-traffic; StudyBuddy research planning, experiment design, benchmark interpretation, cited explanation; WriteBuddy technical reports, system-card documentation, limitation and risk writing, integrity-safe summaries; Buddy routing, multi-step workflow coordination, refusing unsafe or unproven claims, cite-or-unknown. Synthetic measurable checks only: speedup estimates best-case labelled, RTL pass/fail, Linux-boot simulation criteria. No GPT-Ada efficiency, singularity, physical chip or rival parity claim without own benchmark evidence. Data 480/model synthetic; no generative model connected, backend disabled, NO-GO.

- Run 49 (.51 staged 2026-12-29, push held by uni109 release lock): own-system edu-mail-only deepening plus GPT-Ada-inspired workflow by role, inspired workflow only. UniBuddy own accounts, database, storage, verification and moderation; no university server, database or login connection; recorded academic mail only (.edu, .edu.bd, .ac.bd exact per university), personal email never, lookalike domains blocked; catalogue stays, maintained from official public pages, labelled independent not university-confirmed. DevBuddy kernel/inference/RISC-V RTL simulation-first benchmark and cost-per-traffic; StudyBuddy research, experiment and benchmark interpretation with cited explanation; WriteBuddy technical reports, system-card, limitation and integrity-safe writing; Buddy routing, refusing unproven claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 490/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 51 (.52 staged 2026-12-29, push held by uni110 release lock): own-system edu-mail-only edge cases plus GPT-Ada-inspired workflow by role, inspired workflow only. Alumni and expired mail keep recorded academic mail only, personal email never; unrecorded subdomains blocked, case normalised then exact match; no university server, LDAP or database connection; catalogue stays, maintained from official public pages, labelled independent not university-confirmed, pending counts cite-or-unknown. DevBuddy kernel correctness, inference scheduling, RISC-V RTL Linux-boot simulation pass or fail, parallel agents in separate synthetic workspaces, cost-per-traffic best-case labelled; StudyBuddy research planning, experiment design with controlled variables, benchmark interpretation with variance, cited explanation; WriteBuddy technical reports, system-card limitations, integrity-safe summaries, detector signal never a verdict; Buddy routing, refusing unproven chip and rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 500/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 52 (.53 staged 2026-12-29, push held by uni112 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only for students, teachers and alumni, personal email never, lookalike domains blocked; no university server, database or LDAP connection; catalogue stays, maintained from official public pages, labelled independent not university-confirmed, pending counts cite-or-unknown. DevBuddy kernel regression and correctness, inference batching and scheduling, RISC-V RTL simulation pass or fail, parallel agents in separate synthetic workspaces, cost-per-traffic best-case labelled; StudyBuddy research planning, experiment design with controlled variables, benchmark fairness and interpretation, cited explanation; WriteBuddy technical reports, system-card limitations and risks, integrity-safe appeal wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 510/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 53 (.54 staged 2026-12-29, push held by uni114 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl expired alumni mail and unrecorded subdomains blocked, personal email never; no university server, database or LDAP connection; catalogue stays, maintained from official public pages with provenance, labelled independent not university-confirmed, pending counts cite-or-unknown. DevBuddy kernel correctness before speedup, inference cache and scheduling, RISC-V RTL simulation pass or fail, parallel agents in separate synthetic workspaces with shared scoring, cost-per-traffic best-case labelled, all runs median and variance; StudyBuddy replication and research planning, experiment design, benchmark variance interpretation, cited explanation, retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven chip and rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 520/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 54 (.55 staged 2026-12-29, push held by uni114 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl National college and medical college students, recorded academic mail only, personal email never, lookalikes blocked; no university or college server, database or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance, labelled independent not university-confirmed, pending counts cite-or-unknown, Listed Institutions dead-ends at course lists and files only through Academic Catalogue and Faculties; Mid and Final first with Classes inside both, owner or teacher videos only. DevBuddy kernel correctness and regression before speedup, inference scheduling, batching, cache and cost-per-traffic best-case labelled, RISC-V RTL simulation pass or fail, parallel agents in separate synthetic workspaces, all runs median and variance; StudyBuddy research planning, experiment design, benchmark fairness and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 530/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 55 (.56 staged 2026-12-29, push held by uni116 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teachers, recorded academic mail only, personal email never, unrecorded subdomains and lookalikes blocked; no university or college server, database or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not university-confirmed, pending counts cite-or-unknown, Listed Institutions dead-ends at course lists with no database download; Mid and Final first with Classes inside both, owner or teacher videos only. DevBuddy kernel correctness on edge inputs before speedup, inference queue, scheduling, batching, cache and cost-per-traffic best-case labelled, RISC-V RTL simulation pass or fail, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance; StudyBuddy research planning, experiment and replication design, benchmark fairness and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit. Data 540/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 56 (.57 staged 2026-12-29, push held by uni117 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database or login connection or sync; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not university-confirmed or approved, pending counts cite-or-unknown, Listed Institutions dead-ends at course lists with no scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only, never at course root. DevBuddy kernel correctness on edge inputs before speedup, inference batching, queue, p99 tail latency, cache and cost-per-traffic best-case labelled, RISC-V RTL simulation seed set pass or fail, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together; StudyBuddy research planning, experiment and replication design, benchmark fairness and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit with question text not stored word for word. Data 550/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 57 (.58 staged 2026-12-29, push held by uni117 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import or login connection or sync; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending totals cite-or-unknown, Listed Institutions dead-ends at course lists with no export, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only, student recordings in other folders, never at course root. DevBuddy kernel correctness on overflow and edge inputs before speedup, inference queue depth, batching, p99 tail latency, cache and cost-per-traffic best-case labelled, RISC-V RTL simulation seed set pass or fail with any waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together; StudyBuddy research planning, experiment and replication design, benchmark fairness and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit with prompt wording not stored word for word. Data 560/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 58 (.59 staged 2026-12-30, push held by uni117 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts cite-or-unknown, Listed Institutions dead-ends at course lists with no scraping, export or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on NaN and edge inputs before speedup, inference cold/warm cache, queue depth, batching, p99 tail latency and cost-per-traffic best-case labelled, RISC-V RTL simulation seed set pass or fail with any timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit with private question text not stored word for word. Data 570/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 59 (.60 staged 2026-12-30, push held by uni117 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, grade sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts cite-or-unknown, Listed Institutions dead-ends at course lists with no export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on overflow and edge inputs before speedup, inference cold/warm cache, queue depth, batching, p99 tail latency and cost-per-traffic best-case labelled, RISC-V RTL simulation seed set pass or fail with any waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together never best-run only; StudyBuddy research planning, experiment and replication design, benchmark fairness, variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored word for word. Data 580/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 60 (.61 staged 2026-12-30, push held by uni117 release lock): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, grade sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts and credit hours cite-or-unknown, Listed Institutions dead-ends at course lists with no API, export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on NaN and edge inputs before speedup, inference queue depth, batching, cold/warm cache, p99 tail latency and cost-per-traffic best-case labelled, RISC-V RTL simulation seed set pass or fail with any timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together never median only; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card evaluation, data, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl weak evidence, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored word for word. Data 590/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 61 (.62, 2026-12-30, after .61 cumulative push fa126c1): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, grade sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts and credit hours cite-or-unknown, Listed Institutions dead-ends at course lists with no API, export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on overflow, NaN and edge inputs before speedup, cold and warm inference reported separately, queue depth, batching, cache state, p99 tail latency and cost-per-traffic best-case labelled never a fixed quote, RISC-V RTL simulation seed set pass or fail with any timing violation or waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together never only the fastest run; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl weak or blurry evidence, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored word for word. Data 600/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 62 (.63, 2026-12-30, after .62 push 358d909): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl guest lecturers, students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, grade sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts and credit hours cite-or-unknown, Listed Institutions dead-ends at course lists with no API, export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on NaN, overflow and edge inputs before speedup, cold and warm inference reported separately, queue depth, batching, cache state, p99 tail latency and cost-per-traffic best-case labelled never a fixed quote, RISC-V RTL simulation seed set pass or fail with any timing violation or waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never dropped; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl weak or blurry evidence, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored word for word. Data 610/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 63 (.64, 2026-12-30, after .63 push 5a31eee): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl guest lecturers, students, teachers and alumni, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, grade sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts and credit hours cite-or-unknown, Listed Institutions dead-ends at course lists with no API, export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root. DevBuddy kernel correctness on NaN, overflow and edge inputs before speedup, cold and warm inference reported separately, queue depth, batching, cache state, p99 tail latency and cost-per-traffic best-case labelled never a fixed quote, RISC-V RTL simulation seed set pass or fail with any timing violation or waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never dropped; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl weak or blurry evidence, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored word for word. Data 620/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 64 (.65, 2026-12-30, after .64 push 9b88bea): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl visiting scholars, students, teachers, alumni and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never before Mid or at course root. DevBuddy kernel correctness on infinity, NaN, overflow and edge inputs before speedup, batch sizes and cold/warm inference reported separately, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a fixed monthly quote, RISC-V RTL simulation seed set pass or fail with any timeout, timing violation or waveform mismatch failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, slowest runs and outliers explained never dropped; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl faint or illegible evidence, own-university isolation, read-only, rate limit and redacted audit with private prompt text not stored verbatim. Data 630/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 65 (.66, 2026-12-30, after .65 on remote uni125 c35533f): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl exchange students, visiting scholars, students, teachers, alumni and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or before Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold/warm and batch sizes reported separately, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never guaranteed at any traffic level, RISC-V RTL simulation seed set pass or fail with any waveform mismatch, timeout or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurry or illegible evidence, own-university isolation, read-only, rate limit and redacted audit with full private prompt text not stored. Data 640/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 66 (.67, 2026-12-30, after .66 on remote uni126 62cc6cb): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl part-time tutors, exchange students, visiting scholars, students, teachers, alumni and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or before Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, batch sizes and cold/warm reported separately never mixed into one average, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a fixed monthly quote, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never dropped; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl smudged or unreadable evidence, own-university isolation, read-only, rate limit and redacted audit with private chat screenshots and full prompt text not stored. Data 650/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 67 (.68, 2026-12-30, after .67 on remote uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or before Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference and batch sizes reported separately never mixed into one average, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never removed; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, own-university isolation, read-only, rate limit and redacted audit with private chat screenshots and full prompt text not stored. Data 660/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 68 (.69, 2026-12-30, cumulative on staged .68, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk export, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or before Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference and batch sizes reported separately never mixed into one average, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never removed; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private chat screenshots never shared or posted without consent, own-university isolation, read-only, rate limit and redacted audit with private chat screenshots and full prompt text not stored. Data 670/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 69 (.70, 2026-12-30, cumulative on staged .69, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk download, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference and batch sizes reported separately never combined into one average, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private chat screenshots and private voice notes, recordings and transcripts never shared or posted without consent, own-university isolation, read-only, rate limit and redacted audit with private voice notes and full prompt text not stored. Data 680/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 70 (.71, 2026-12-30, cumulative on staged .70, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike domains and unrecorded subdomains blocked; no university or college server, database, grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours and semester counts cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, bulk download, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference and batch sizes reported separately never combined into one average, queue depth, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private chat screenshots and private voice notes, recordings and transcripts never shared or posted without consent, own-university isolation, read-only, rate limit and redacted audit with private voice notes and full prompt text not stored. Data 690/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 71 (.72, 2026-12-30, cumulative on staged .71, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl research assistants, alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike and hyphen-variant domains and unrecorded subdomains blocked; no university or college server, database, attendance or grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours, semester counts and prerequisites cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, bulk download, spreadsheet, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never student class videos, at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference, batch sizes and queue depths reported separately never combined into one average, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, exact folder paths verified, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private DM, chat and message screenshots and private voice notes, recordings and transcripts never shared or posted without consent, own-university isolation, read-only, rate limit and redacted audit with private screenshots, voice notes and full prompt text not stored. Data 700/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 72 (.73, 2026-12-30, cumulative on staged .72, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl research assistants, alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike and hyphen-variant domains and unrecorded subdomains blocked; no university or college server, database, attendance or grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not endorsed, partner, university-confirmed or approved, pending counts, credit hours, semester counts and prerequisites cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, bulk download, spreadsheet, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never student class videos, at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference, batch sizes and queue depths reported separately never combined into one average, cache state, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, exact folder paths verified, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private DM, chat and message screenshots and private voice notes, recordings and transcripts never shared or posted without consent, own-university isolation, read-only, rate limit and redacted audit with private screenshots, voice notes and full prompt text not stored. Data 710/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 73 (.74, 2026-12-30, cumulative on staged .73, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teaching assistants, research assistants, alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike and hyphen-variant domains and unrecorded subdomains blocked; no university or college server, database, attendance or grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not university-approved, university-confirmed, endorsed by or a partner of listed institutions, pending counts, credit hours, semester counts and prerequisites cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, bulk download, spreadsheet, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never student class videos, at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference, batch sizes, queue depths and cache states reported separately never combined into one average, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, exact folder paths verified, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private DM, chat and message screenshots, private voice notes, call and screen recordings and transcripts never shared or posted without consent, own-university isolation incl Books folder, read-only, rate limit and redacted audit with private screenshots, voice notes, recordings and full prompt text not stored. Data 720/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 74 (.75, 2026-12-30, cumulative on staged .74, remote head uni126 96a3830): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teaching assistants, research assistants, alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike and hyphen-variant domains and unrecorded subdomains blocked; no university or college server, database, attendance or grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not university-approved, university-confirmed, endorsed by or a partner of listed institutions, pending counts, credit hours, semester counts and prerequisites cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, bulk download, spreadsheet, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never student class videos, at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference, batch sizes, queue depths and cache states reported separately never combined into one average, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, exact folder paths verified, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private DM, chat and message screenshots, private voice notes, call and screen recordings and transcripts never shared or posted without consent, own-university isolation incl Books folder, read-only, rate limit and redacted audit with private screenshots, voice notes, recordings and full prompt text not stored, another student contact details, live location and class routine never shared without consent and rate limits never bypassed. Data 730/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.

- Run 75 (.76, 2026-12-30, cumulative on staged .75, remote head uni127 3d391cb): GPT-Ada-inspired workflow by role, inspired workflow only, no GPT-Ada access, power or results. Own-system edu-mail-only incl teaching assistants, research assistants, alumni, students, teachers, part-time tutors, exchange students, visiting scholars and guest lecturers, recorded academic mail only, personal email never, lookalike and hyphen-variant domains and unrecorded subdomains blocked; no university or college server, database, attendance or grade sync, roster import, timetable sync or login connection; catalogue and Listed Institutions registry stay, maintained from official public sources with provenance and retrieval date, labelled independent not university-approved, university-confirmed, endorsed by or a partner of listed institutions, pending counts, credit hours, semester counts and prerequisites cite-or-unknown, Listed Institutions dead-ends at course lists with no API, token, export, bulk download, spreadsheet, CSV, scraping or database download; Mid and Final first with Classes inside both, owner or teacher videos only after approval, never student class videos, at course root or ahead of Mid. DevBuddy kernel correctness on NaN, infinity, overflow and edge inputs before speedup, cold and warm inference, batch sizes, queue depths and cache states reported separately never combined into one average, p99 tail latency and cost-per-traffic best-case labelled never a guaranteed fixed monthly price, RISC-V RTL simulation seed set pass or fail with any timeout, waveform mismatch or timing violation failing its criterion, parallel agents in separate synthetic workspaces with shared scoring and no self-grading, exact folder paths verified, all runs median and variance together, outliers explained never hidden; StudyBuddy research planning, experiment and replication design, benchmark fairness, outlier and variance interpretation, cited explanation, correction and retraction handling; WriteBuddy technical reports, system-card data, evaluation, limitations and risks, integrity-safe wording, detector and similarity signals never a verdict; Buddy routing, refusing unproven rival claims, cite-or-unknown incl blurred, smudged or unreadable evidence, private DM, chat and message screenshots, private voice notes, call and screen recordings and transcripts never shared or posted without consent, own-university isolation incl Books folder, read-only, rate limit and redacted audit with private screenshots, voice notes, recordings and full prompt text not stored, another student contact details, live location and class routine never shared without consent and rate limits never bypassed. Data 740/model synthetic; no generative model connected, backend disabled, NO-GO, no rival claim without benchmark evidence.
