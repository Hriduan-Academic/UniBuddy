# UniBuddy — PRODUCTION STATUS

**Assessment:** 26 December 2026 (Asia/Dhaka)  
**Decision: NO-GO.** No component is certified production-ready. No claim of being hacker-proof.  
**Current phase:** disposable synthetic verification implementation — **incomplete**. Do not start another feature phase.

## Executive assessment and provenance

The requested complete executable 35-case Auth/REST/Storage foundation has **not** been delivered. This update adds a limited user-scoped HTTP probe and offline mock tests; it does not implement all cases, create fixtures, run migrations, or verify Supabase. **All 35 matrix cases remain NOT TESTED.** No live service, Auth account, database, Storage, email, production system or student data was contacted. No credentials were supplied. The user identified pushed commit `660f5cc`, but the supplied archive contains no Git metadata: neither its full SHA, pushed state nor archive-to-commit equivalence has been established. This output adds changes and is not identical to that commit. Supplied ZIP SHA-256: `c257acd0cd14bbdf8edabc426dd3ba66faf07a736cb52ec97f3de2cc798989c9`.

The user identified project `fpiutvsyvoimmwxzejbo` at `https://fpiutvsyvoimmwxzejbo.supabase.co`, described as Free and disposable. Ownership, identity, plan, contents, isolation, permissions and teardown authorization were not independently verified. A free plan is not a safety guarantee. Backend configuration stays off with URL and key empty. Seeds remain disabled; no seed was run. No legacy SQL was added. No features were added or enabled.

## What changed in this delivery

- Added `scripts/verification/synthetic_http.py`: constrained, opt-in, user-scoped sign-in and partial REST probes in both tenant directions, plus optional private-object reads with positive controls. It never automatically provisions fixtures, runs SQL, writes tenant rows, creates signed URLs or performs cleanup. Output contains sanitized categorical observations and holds all 35 case outcomes at NOT TESTED. A visible leak is a stop signal, not an automated certification.
- Added `scripts/verification/test_synthetic_http.py`: offline mock tests for identity failure, two-way reads, leak reporting even without a control, missing controls, optional Storage reads, credential/evidence permissions, no secret output and explicit live opt-in. These validate only parts of the harness, not Supabase authorization.
- Added `docs/SYNTHETIC_HTTP_GUIDE.md` with operator gates, external secret-file schema, incomplete coverage and evidence limitations. Updated the execution guide, matrix provenance note and this status. Historical files may describe earlier handoffs; this file takes precedence for current status.
- Unchanged migrations, frontend, public assets, feature gates and catalogue; no new feature or automatic seed.

## Probe coverage — partial, not case-complete

| Case | Implemented probe | Required work still missing |
|---|---|---|
| AUTH-05 | Password sign-in of two synthetic actors; user ID and authenticated role check. | Invalid password, unknown-user recovery, enumeration, rate and email tests. |
| DB-02 | A/B REST reads for faculties, departments, programs and courses; own-row positive controls. | Independent foreign fixture existence and full case evidence/review. |
| PRIV-01 | Self profile and cross-tenant reads in both directions. | Directory defaults and independent observer/fixture checks. |
| STORE-01 | Optional A/B same-user and cross-user reads of pre-created synthetic objects. | Writes/deletes, independent object existence, full policy review and all required controls. Current frozen policy may prevent positive controls. |
| FEATURE-01 | GET checks for posts/messages/events/reports/resources. | Fixture-aware verification, writes, every endpoint and RPC; no success claim. |

Other 30 matrix cases have no probe in this runner. Even the five partially probed cases remain NOT TESTED: no complete case has been executed, and no user-scoped live test has been run. Empty results, errors, 404s, missing features, a disabled UI or a privileged SQL test are not proof of tenant security. `docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv` is the 35-row blank template; the case cards are checklists, not 35 executable scripts.

## Accounts, authorization and security

- **Email/password/reset:** UI/adapter and database eligibility proposals only. Real confirmation, login, reset, redirect allowlist, token expiry/reuse, email changes, anti-enumeration and abuse resistance are not live tested. A synthetic sign-in script alone does not implement or validate these flows.
- **Fields and roles:** proposals include student/faculty/alumni, university, faculty, department, program and joining/passing years. Persistence and server-side restrictions, including prevention of student-to-teacher/admin promotion, require end-to-end proof. UI navigation is not an authorization boundary.
- **Institutional trust:** independent authorities for universities, domains, faculties, departments, degrees, courses and moderation owners are not established. Faculty approval and a privacy-reviewed alumni path without university email are missing or unverified; mailbox access does not establish institutional authority.
- **Admin, sessions, deletion and privacy:** enforced admin MFA/recent authentication, full session inventory and revocation, rate limits, audit access/retention/alerts, incident response, and reauthenticated end-to-end deletion across Auth, rows, files and backups are missing or unverified. Reporting foreign keys may conflict with deletion/retention. No directory opt-in or cross-tenant privacy claim is live proven. Same-origin browser token access remains an XSS risk.
- **Isolation:** proposed tenant-scoped profiles and same-tenant typed report targets are not live verified. RLS, grants, function ownership/search paths, direct links, posts, messages, files, AI answers/citations/snippets and search need independent audit and adversarial synthetic tests. Six report-target kinds need coverage. A denial without an independently verified fixture is inconclusive.

## Product and infrastructure status

- **Backend/database:** browser integration disabled. Migrations 001–003 are proposals for a fresh empty disposable project; no SQL execution, migration runtime, rollback, backup/restore or independent sign-off verified. 003 may abort on nonempty projects; migrations commit separately, so partial application is possible. Before 001, independently inventory Storage policies: 001 touches named policies before 003 checks them. Do not drop unknown policies to make tests pass.
- **Storage:** private bucket/policy and feature freeze are proposed, not live verified. Upload, download, permissions, scanning, quotas, signed URL expiry/revocation and cross-tenant isolation are not established.
- **AI/Buddy:** floating UI and deterministic local helper are preview only, not a verified live model, tenant-aware retrieval, privacy, citations or quality system.
- **Payments/earnings:** preview/roadmap only; no verified checkout, ledger, payout, KYC, refunds, tax or provider integration.
- **Moderation:** reports schema/freeze and preview only; no independently authority-owned operational review, appeals or enforcement.
- **Messaging/social/files:** frontend and schema preview; frozen proposals are not proof of live delivery, privacy or tenant isolation.
- **Pages/UI:** general pages and catalogue are previews; university-specific destination enforcement and independently verified academic hierarchies remain incomplete. Branding, early-preview placement, responsive controls and floating Buddy were retained, not reimplemented or newly validated on all devices.
- **Domain, sitemap, robots and Search Console:** production domain, DNS, TLS, redirects and deployment unknown/NOT TESTED. Generation capability exists; production sitemap/robots output, indexing and Search Console ownership/submission are NOT TESTED. Robots is not access control.

## Assets and placement

- `public/assets/brand/unibuddy-icon.svg` and `unibuddy-logo.svg`: brand sources; `public/assets/icon.svg`: favicon; `brand/icon-192.png` and `brand/icon-512.png`: manifest icons.
- `public/assets/abstract-campus-animation.svg`: home hero. `public/assets/generated/hero.svg`: welcome; `library.svg`: courses; `upload.svg`: upload preview; `community.svg`: community; `alumni.svg`: alumni; `ai.svg`: home/AI preview; `empty-state.svg`: home empty state. Media-generation JSON sidecars remain adjacent. Full inventory and placement: `docs/ASSET_MANIFEST.md`.
- Asset authorship, licences, AI-generation terms and catalogue rights need verification. Public assets are not private file storage; institutional data is not authoritative merely because included.

## Tests, evidence and limitations

- **PASS — offline probe unit tests:** `python3 scripts/verification/test_synthetic_http.py`; seven mock tests. No real Auth, REST or Storage calls. `docs/LOCAL_TEST_EVIDENCE_THIS_DELIVERY.txt` records command output.
- **PASS — offline source safeguards:** `python3 scripts/verification/preflight.py` and `python3 scripts/verification/test_preflight.py` checked backend config, disabled seeds, legacy SQL absence, 35 unique untouched cases and source migration hashes. Heuristic public-file secret check cannot prove no secrets exist.
- **FAIL then rerun:** first `npm test` failed at the domain browser check because no local preview server was running; preceding API/account/schema/migration/asset checks passed. Rerun with a local server: **PASS**, exit 0; 51 routes checked, 408 local route/theme/viewport loads, mocked account/browser checks passed. These are not live security tests or proof of real-device accessibility.
- **NOT TESTED — all 35 live matrix cases:** no real project identity/emptiness, SQL migrations, Auth/email, RLS, Storage, roles, MFA, rate controls, deletion, audit, cross-tenant feature security, domain/indexing or teardown was tested. No live evidence or sign-off exists. Also not tested: independent security/privacy review, full accessibility, physical devices, load, incident response and backup restoration.

Migration source SHA-256 (identifiers, not proof of correctness or deployment):

- `202612260001_unibuddy_core.sql`: `1db5d6c2538f5f53798d25b845f3f00bb9794ba41cab07064d6a57145ad62579`
- `202612260002_account_isolation.sql`: `00b4c55ca250055f8e4196ea18f8ff827c7e49cbfb953d20efd5a213b5eebb1a`
- `202612260003_migration_findings.sql`: `93cd687469cfa5595200f8c6f7bef77f88dad4d34ca76087de3b4ff327fa3b14`

## Launch blockers and next exact steps

1. Preserve NO-GO, disabled backend and feature freeze; use no real student data. Obtain a full reviewed Git checkout and reconcile it with the **input** archive and user-reported `660f5cc`; then record the actual candidate SHA and independent security approval. This output is modified.
2. An authorized owner verifies the named project is fresh, isolated and disposable, inventories users/data/Storage/policies before migration 001, authorizes teardown and supplies credentials via an operator-controlled private channel. If any condition is absent, stop.
3. Independently review all migrations, grants, RLS, functions, trigger dependencies, report/deletion implications, Storage and test scripts; run the reviewed read-only preflight and apply 001→002→003 without seeds only after separate approval. Stop on errors; do not wipe unknown state. Capture exact hashes and version.
4. Finish executable user-scoped coverage for **all 35** cases, not just the current probes: Auth confirmation/reset/session/email controls; actor states and role/authority/MFA/rate/audit/deletion workflows; bidirectional reads and writes with positive and owner-side affected-state controls; all six report kinds; Storage upload/download/delete/signed-link semantics; feature freezes, direct links, tenant search/AI and cleanup. Implement missing product controls before trying to verify them. Independently review every test and safe fixture/teardown mechanism.
5. Run only on synthetic fixtures under the approved disposable project. Record sanitized expected/observed results, positive controls, affected-row/object checks, actor/tenant, project ref, full candidate SHA, migration hashes, database version, UTC time, tester/reviewer, restricted evidence URI and checksum. Retain NOT TESTED for cases without complete live evidence; separately flag demonstrated failures. Never record secrets, tokens, headers, email addresses or raw content.
6. Resolve institutional verification, MFA, rate limits, audit, sessions, deletion, privacy/retention, Storage and every isolation failure; then repeat tests, perform independent security/privacy/operational review and controlled teardown. Only after explicit phase sign-off should a separate feature phase be considered. No production-ready claim until relevant live controls are independently verified.
