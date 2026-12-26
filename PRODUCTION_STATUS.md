# UniBuddy — PRODUCTION STATUS

**Assessment:** 26 December 2026 (Asia/Dhaka).  
**Decision: NO-GO. Nothing is certified production-ready or hacker-proof.**  
**Phase:** synthetic security-verification foundation — incomplete. Do not start a feature phase.

## Baseline and scope

The supplied ZIP is the baseline, including its status PDF, retained at `docs/archive/previous-build/PRODUCTION_STATUS_input_baseline.pdf`. Its SHA-256 is `11d47784357f4f047b9531298b8b993b0327a62d866242748a2299215534977f`. The user reports all 166 shared files match commit `a31a989` and 125 repository-only tracked files are obsolete; that comparison was not independently repeated. It is not a prerequisite for this work. GitHub-only files, including legacy SQL, were not imported or used. This output is a modified archive, not a Git commit or a claim that the output tree matches one. Historical documents can describe earlier deliveries; this report and `SYNTHETIC_EXTENDED_PROBES.md` govern this delivery.

The named Supabase project is `fpiutvsyvoimmwxzejbo`, URL `https://fpiutvsyvoimmwxzejbo.supabase.co`, described by the user as disposable and Free. Its identity, ownership, isolation, emptiness, migrations and plan were not independently checked. No Supabase, email, DNS, production or student data was contacted. There were no live synthetic credentials or reviewer/fixture evidence. Browser backend config remains disabled with URL and key empty. Seeds remain disabled. No SQL was executed, no feature was added or enabled, and no real student data was used.

## Delivered versus requested

The request for **all 35 executable Auth/REST/Storage cases is not completed**. The baseline matrix has 35 broader cases: some require human preflight, authority and infrastructure review, mail capture, cleanup or currently missing product controls, not merely HTTP calls. No complete case has been live executed. The matrix remains **35 NOT TESTED**. New probes are only small components of DB-02, DB-03, DB-04, ROLE-01, ROLE-04 and STORE-02; the baseline probes cover parts of AUTH-05, DB-02, PRIV-01, STORE-01 and FEATURE-01. A mock pass, empty response, forbidden response, guessed target or unimplemented endpoint is not case verification.

### Changes in this delivery

- `scripts/verification/state_and_signed_probes.py` adds anonymous A/B and pending, suspended-membership and revoked-domain hierarchy reads, student membership/role RPC observations, plus optional same- and cross-tenant 30-second signing requests. It never logs or follows signed URLs. State provenance and foreign object existence must be independently verified. Expiry and post-revocation URL behavior are **not** tested.
- `scripts/verification/mutation_probes.py` adds explicitly gated A→B and B→A profile-update attempts, and direct student self-promotion attempts for A/B, with user-scoped before/after controls. A successful attack can really change synthetic rows or roles. It stops after a detected change or an inconclusive post-check; it does not roll back. Separate owner inspection is mandatory even after transport failure.
- `scripts/verification/test_state_and_signed_probes.py` and `test_mutation_probes.py` add offline fake-transport tests. `synthetic_http.py` and its tests now accept the specified input-archive SHA-256 rather than requiring an unrelated checkout SHA. The configured hash is an unverified claim; independently hash the actual input and candidate.
- `docs/SYNTHETIC_EXTENDED_PROBES.md`, `SYNTHETIC_HTTP_GUIDE.md`, `DISPOSABLE_EXECUTION.md`, test evidence and this report describe the archive baseline, guardrails and limitations. The retained case cards and matrix remain the source of the 35 case descriptions.
- Frontend, schema/migrations, seeds, assets and feature gates were not changed. `docs/CHANGED_FILES_CURRENT_DELIVERY.txt` lists changed and added paths.

### Coverage gaps by case group

- **PRE-01–04:** source preflight is heuristic only. Owner confirmation of environment, independent migration/grant/RLS/Storage review, and reliable secret review remain manual; no complete preflight evidence exists.
- **AUTH-01–05 and SESS-01:** confirmation and change-email mail capture, redirect allowlist and token expiry/reuse, eligibility and forged membership requests, invalid login/recovery enumeration, sign-out, expiry and revocation lack complete executable and live evidence. Baseline has two-user password sign-in only.
- **DEL-01–02, ROLE-01–04, ALUM-01–02, MFA-01–02, RATE-01, AUD-01:** full deletion/retention, authority approval, alumni without university email, admin MFA/step-up, rate controls and comprehensive restricted audit are missing or unverified. The new direct role patch and RPC observations cover only fragments; they do not test metadata forgery, all promotion endpoints, approval or audit side effects.
- **PRIV-01 and DB-01–04:** directory defaults, complete exposed-object inventory, tenant reads/writes/deletes, all actor states and independently verified affected state remain incomplete. New cross-profile update tests are not comprehensive cross-tenant mutations. Same-user controls are not a privileged inventory.
- **STORE-01–02:** baseline optional reads and new optional signing requests do not cover upload, overwrite, delete, public bucket exposure, following URLs, expiration or access after membership/domain revocation. The baseline freezes Storage access; missing same-tenant access is a blocker, not evidence of isolation. Signed URLs can remain usable until expiry depending on actual implementation; immediate revocation must never be assumed.
- **FEATURE-01–02, ROUTE-01, AUTHORITY-01, COMMON-01, CLEAN-01:** complete frozen endpoint/RPC writes, private AI/search/direct links, dynamic authorization, institutional provenance, public/private boundaries, owner-approved teardown and evidence retention are unimplemented or unverified. No private AI or search isolation is claimed.

## Account, isolation and security status

- **Account foundation:** email/password/reset UI and backend proposals are previews/scaffolds; email confirmation, secure redirects, reauthentication and session behavior require live synthetic verification. User profile fields and student/faculty/alumni journeys are not verified end-to-end.
- **Roles and institutional authority:** server checks are proposed in migrations, but student escalation resistance is not verified. Faculty/department authority, no-university-email alumni verification and trustworthy verification of universities, domains, faculties, departments, programs, courses and moderation owners are incomplete or unverified.
- **Privacy/isolation:** migrations propose tenant-keyed profiles, typed report-target foreign keys, membership eligibility and RLS. Full grants, function ownership/search paths, RLS on every exposed private object, direct IDs, cross-tenant feature data, citations/snippets/search and all write paths require independent review and live controlled tests. Do not infer security from UI routes. Six report target types and deletion/retention interactions require review.
- **MFA, rate, audit, abuse and deletion:** enforced admin MFA and recent authentication, reliable throttling and alerting, complete restricted audit, safe session revocation and reauthenticated end-to-end deletion across Auth, rows, objects, backups and lawful retention are missing or unverified. Same-origin script compromise remains a token-exposure risk. Never describe the site as hacker-proof.

## Backend, product and infrastructure

- **Database/backend:** frontend adapter disabled. Migrations 001, 002 and 003 are proposals for a fresh empty disposable project only; not applied or runtime-tested here. Migration 001 touches named Storage policies before 003 checks them; inventory before any application. Each migration commits separately and a later failure can leave partial state. Backups, restore and rollout are NOT TESTED. Automatic seeds are disabled; neither seed was run.
- **Storage/files:** private bucket, policy and feature freeze are proposals, not live proof. Actual upload/download, signed-link lifetime/revocation, malware scanning, rights, quotas and data isolation are not established.
- **AI:** floating Buddy and deterministic local helper are preview only. No live model, private tenant-aware retrieval, citations, safety or accuracy guarantees have been verified.
- **Payments/earning:** preview/roadmap only; no verified payment provider, ledger, payout, KYC, refunds or tax process.
- **Moderation:** report schema and UI preview only; no verified operational ownership, trusted reviewers, appeals or enforcement.
- **Messaging/social/events:** UI and schema previews; no verified delivery, tenant privacy, moderation, abuse resistance or production operations.
- **UI/brand:** baseline UniBuddy name/icon, single early-preview notice, responsive controls, arrows/dropdowns, faculty catalogue and floating Buddy were retained. Mocked automated browser checks passed on selected viewport sizes; physical devices, accessibility and every interaction were not verified. Catalogue data is not an independently verified authority.
- **Domain/SEO:** live domain, DNS, TLS, redirects, deployment and indexing are NOT TESTED. Local host-aware canonical/robots checks passed; production sitemap and robots publication, Search Console ownership and submission remain NOT TESTED. Robots is not access control.

## Asset list and placement

- `public/assets/brand/unibuddy-icon.svg` and `unibuddy-logo.svg`: brand sources; `public/assets/icon.svg`: favicon; `assets/brand/icon-192.png` and `icon-512.png`: manifest icons. Header/footer use the shared mark.
- `public/assets/abstract-campus-animation.svg`: home hero. Under `public/assets/generated/`: `hero.svg` for welcome, `library.svg` for courses, `upload.svg` for upload preview, `community.svg` for community, `alumni.svg` for alumni, `ai.svg` for home/AI preview and `empty-state.svg` for the home library. Adjacent JSON files are provenance sidecars. `docs/ASSET_MANIFEST.md` contains the full map and placement rules.
- Asset creator, licence, generation terms, catalogue rights and institutional permissions need confirmation. Public asset folders are not private file storage.

## Tests and evidence

- **PASS — offline synthetic-runner unit tests:** 8 baseline-runner tests, 5 state/signing mock tests and 4 mutation mock tests. These test fake responses and guard logic, not Supabase. Exact output: `docs/LOCAL_TEST_EVIDENCE_CURRENT_DELIVERY.txt`.
- **PASS — offline preflight:** disabled backend and seeds, no legacy SQL under `backend/legacy`, three migration source hashes, 35 distinct matrix rows still NOT TESTED, and a heuristic public-file secret-pattern check. This is not a complete secret audit or evidence of live authorization.
- **PASS — local `npm test`:** local preview server used; API/account/schema/migration/asset/domain tests and mocked browser tests passed, including 408 route/theme/viewport loads and 51 shared-shell routes. Exact log: `docs/LOCAL_NPM_TEST_CURRENT_DELIVERY.txt`. These results do not verify production, actual browser devices or live Auth/RLS.
- **NOT TESTED — all 35 live matrix cases:** no approved live fixture, migration execution, real Auth/REST/Storage calls, mail or privileged observer, database inventory, security reviewer sign-off, domain, teardown or independent live evidence. No claim that any case passed.
- **NOT TESTED:** independent security/privacy/legal review; robust secret scan; real device and full accessibility testing; operational monitoring, incident response, load, backup and restore; rate limits, MFA and account deletion.

Migration source SHA-256 identifiers, not proof of deployment or correctness:

- `202612260001_unibuddy_core.sql`: `1db5d6c2538f5f53798d25b845f3f00bb9794ba41cab07064d6a57145ad62579`
- `202612260002_account_isolation.sql`: `00b4c55ca250055f8e4196ea18f8ff827c7e49cbfb953d20efd5a213b5eebb1a`
- `202612260003_migration_findings.sql`: `93cd687469cfa5595200f8c6f7bef77f88dad4d34ca76087de3b4ff327fa3b14`

## Launch blockers and next exact steps

1. Stay in the current verification phase, with the backend off and features frozen. Independently review this candidate and all three migrations, their grants/RLS/functions, report/deletion behavior and Storage policies. Record the input hash and actual candidate tree hash; no GitHub cleanup or legacy SQL is required.
2. An authorized owner separately verifies the named project is the intended fresh, empty isolated disposable environment, inventories Auth/data/Storage and existing policies before 001, approves synthetic fixtures and teardown, and supplies only public client keys and synthetic credentials privately. Stop on unknown state; never wipe it to proceed. No automatic seeds.
3. After review, apply only 001→002→003 under the gated procedure, recording database version, source hashes and any failure. Create reviewed synthetic A/B, pending, suspended and revoked-domain fixtures with independently observed provenance. Prepare private evidence storage and an owner remediation plan.
4. Finish the missing executable scenarios listed above. In particular implement safe fixture-aware bidirectional inserts/updates/deletes, independent unchanged-state checks, direct IDs and report types, account/email/session flows, role/authority/abuse controls, and Storage writes plus signed-URL expiry/revocation. Missing product controls must be implemented and separately reviewed before their positive paths can be tested. No feature roadmap phase until the foundation is complete and verified.
5. Run reviewed tests only against synthetic disposable fixtures. Record expected/observed status and counts, fixture controls, affected state, tester/reviewer, project identity, candidate and migration hashes, UTC timestamps and a restricted evidence reference/checksum without secrets. Investigate and remediate anomalies; rerun. Keep each matrix case NOT TESTED until complete live evidence and review are supplied.
6. Only after independent security/privacy review, controlled cleanup, operational readiness and live verification should any production-readiness decision be revisited.
