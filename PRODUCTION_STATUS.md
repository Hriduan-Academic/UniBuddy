# UniBuddy — Production status

**Assessment:** 26 December 2026 (Asia/Dhaka)  
**Decision:** NO-GO. Nothing is certified production-ready or hacker-proof.  
**Current phase:** disposable Supabase synthetic-verification preparation, blocked on source provenance, independent review, access and operator safety gates. This is not a feature phase.

## Executive summary and evidence boundary

This handoff improves the safety and preparation for the next foundation phase; it does **not** implement, execute, or verify the complete foundation. No Supabase project, Auth, email, database, Storage, real user or production service was contacted. No migrations were applied. All 35 live cases remain NOT TESTED; there are not 35 executable tests in this package. The project `fpiutvsyvoimmwxzejbo` and its URL were supplied by the user. Its ownership, current contents, isolation, credentials and suitability were not independently verified. The preview backend remains disabled and public Supabase URL/key fields remain empty. No real student data may be used.

The user identified commit `288d376` as the latest pushed foundation commit. The supplied archive has no Git metadata, so the full commit, pushed state and archive-to-commit equivalence are not verified. Input archive SHA-256: `4b6904e6741a2361a62c0dff6046ef219c9a1b8eab50c017f6e5cf6721404651`. The prior PDF refers to a different historical input/commit; those are not evidence for this delivery. Reconcile the original input against a verified checkout before review. This handoff itself modifies that input and therefore is not identical to the commit.

## Changes in this handoff

- Disabled both automatic database seeds in `backend/supabase/config.toml` and replaced the obsolete test expectation with a disabled-seed assertion in `tests/schema-check.cjs`. The unverified catalogue seed and directory seed remain as source files but must not be applied before isolation passes and separate review; no catalogue was loaded.
- Removed six legacy SQL files under `backend/legacy/unreviewed/`; other historical non-SQL materials remain and are not deployment instructions. Canonical migrations 001–003 remain unchanged.
- Added offline gate `scripts/verification/preflight.py`, its smoke test, a read-only empty-project SQL gate, an inventory SQL proposal, and a generator for 35 checklist cards. They do not connect automatically, prove authorization or replace independent review. The secret check is heuristic and limited to public files; it cannot prove absence of all secrets anywhere in the archive.
- Added `docs/DISPOSABLE_EXECUTION.md` and `docs/SYNTHETIC_CASE_CARDS.md`; updated the prior-SHA note in the 35-case matrix; added current-status banners to historical guidance. Added a B→A faculty/profile control to the existing transactional SQL proposal; it is unexecuted and covers only part of the matrix. No actual Auth/HTTP/Storage test implementation was added.
- Retained existing preview pages, branding and assets; no new feature was enabled. The archived UI and roadmaps are not evidence of a working service. See `docs/ASSET_MANIFEST.md` for placement details.

## Project and migration fingerprints

- Target named by user: `https://fpiutvsyvoimmwxzejbo.supabase.co`. No connection or credential was supplied. Project state and ownership: NOT TESTED. A Free plan is not a safety guarantee.
- `202612260001_unibuddy_core.sql`: `1db5d6c2538f5f53798d25b845f3f00bb9794ba41cab07064d6a57145ad62579`.
- `202612260002_account_isolation.sql`: `00b4c55ca250055f8e4196ea18f8ff827c7e49cbfb953d20efd5a213b5eebb1a`.
- `202612260003_migration_findings.sql`: `93cd687469cfa5595200f8c6f7bef77f88dad4d34ca76087de3b4ff327fa3b14`.
- These fingerprints are identifiers, not proof of review, correct SQL, execution or provenance. Only for a fresh, empty, independently reviewed disposable environment. Migration 003 intentionally aborts for some nonempty states and does not provide a populated-project migration.

## Account, trust, privacy and isolation status

- **Email and password login/reset:** adapter, UI and SQL eligibility logic are scaffolds; confirmation, delivery, resets, redirects, anti-enumeration, changes and token expiry are NOT LIVE TESTED. Mailbox control does not establish student, faculty or alumni authority.
- **Account fields/roles:** request UI and proposed SQL include student/faculty/alumni, university, faculty, department, program and joining/passing years. Trusted review and complete persistence/eligibility behavior are unverified. Student-to-teacher/admin escalation must be denied server-side; source proposals are not live proof.
- **Alumni and faculty verification:** independent university/department authority, evidence handling, reviewer scope, appeals and revocation are missing. No safe alumni route without university email is implemented. The real authority for domains, faculties, departments, degrees, courses and moderation owners remains to be established.
- **Admin MFA, abuse and audit:** enforceable server-side admin MFA and recent authentication, operational rate limits and abuse response are missing or unverified. A limited proposed audit trigger is not a complete tamper-resistant audit, alerting or retention system.
- **Sessions, deletion and privacy:** full reauthenticated deletion across Auth, tenant rows, files, third parties and backups is not implemented/tested; reporting foreign keys can conflict with deletion/retention. Session inventory/revocation, consent, export, retention and backup restoration need design and evidence. Same-origin JavaScript exposure of browser tokens increases XSS risk.
- **Tenant isolation:** migration 003 proposes `(university_id,user_id)` profiles and same-tenant typed report references; other rows/functions must be inventoried and independently reviewed. RLS and grants are NOT LIVE TESTED. No A→B or B→A HTTP denial, affected-row proof or cross-tenant isolation for files, messages, posts, direct links, searches, snippets, AI output or citations has been established. UI routing is not an authorization boundary.
- **Storage:** proposed private bucket and freeze, not verified. Migration 001 creates and replaces named Storage policies; 002 drops them; 003 checks remaining policies. Because 001 touches policies before 003, inventory the project and stop on unknown state before applying 001. Existing public buckets, policies, grants, signed links, antivirus, quotas and deletion behavior need live review and tests. Never remove unknown policies just to pass preflight.

## Product and infrastructure status

- **Backend/database:** backend gate off; three unexecuted migration proposals and incomplete synthetic SQL test. No database deployment, migration syntax/runtime, live API, independent approval, backup or restore verification. Seed execution disabled. Project identity/emptiness is not established.
- **Storage/files:** UI illustrations and frozen schema only; no verified upload, download, scanning, permissions, rights, private-link expiry or cross-tenant protection.
- **AI/Buddy:** floating entry and local deterministic helper are preview/demo only. No verified live model, tenant-aware retrieval/citations, security, privacy or quality testing.
- **Payments/earnings:** roadmap/preview only; no verified provider, checkout, payout, ledger, KYC, refunds or tax/legal workflows.
- **Moderation:** preview and frozen reports schema; no operational authority-owned review queue, appeal or enforcement.
- **Messaging/social:** frontend/schema preview and frozen grants, not verified live delivery, attachments, retention or tenant isolation.
- **Pages and hierarchy:** general/static pages and sample catalogue remain preview content; authenticated university-specific destinations and authority-verified faculties, departments, degree programs, courses and domains remain incomplete. Existing visual consistency/responsiveness checks are not validation on every device.
- **Domain, DNS, TLS:** production host and deployment unknown; NOT TESTED. **Sitemap/robots:** generation capability exists, but production host, output, redirects and indexing are NOT TESTED; robots is not an access control. **Search Console:** domain ownership, sitemap submission and indexing NOT TESTED.

## Asset placement and rights

- `public/assets/brand/unibuddy-icon.svg`: common icon source for header/footer; `public/assets/icon.svg`: favicon; `public/assets/brand/unibuddy-logo.svg`: logo source; `icon-192.png` and `icon-512.png` in that brand folder: manifest icons.
- `public/assets/abstract-campus-animation.svg`: home hero. `public/assets/generated/hero.svg`: welcome; `library.svg`: courses; `upload.svg`: upload preview; `community.svg`: community; `alumni.svg`: alumni; `ai.svg`: home/AI preview; `empty-state.svg`: home/library empty state. See `docs/ASSET_MANIFEST.md` for full placement and sidecars.
- Source and licence/redistribution rights for visual assets and catalogue require verification. User-uploaded private files must never be stored in public assets. Do not treat catalogue contents as verified institutional authority.

## Test results and evidence

- **PASS — local regression rerun:** `npm test`, exit 0. Mock API/account and static schema checks passed; asset check covered 51 HTML routes; local browser check loaded 408 route/theme/viewport combinations with zero scripted issues; dropdown, hierarchy, local domain and mocked account-browser checks passed. These do not establish SQL correctness, Supabase security, full accessibility or real-device support. Evidence: `docs/LOCAL_TEST_EVIDENCE_CURRENT.txt`.
- **PASS — offline safeguards:** `python3 scripts/verification/preflight.py` and `python3 scripts/verification/test_preflight.py`: backend config empty/off, seeds disabled, no legacy SQL, 35 unique cases remain NOT TESTED, and three migration hashes printed. Public secret-pattern scan found no candidates; a separate broader non-binary heuristic scan also found no candidates. Neither scan proves secrets are absent.
- **FAIL, corrected locally — initial `npm test`:** the old schema check required the catalogue seed in automatic seed configuration. Updated it to require seeding disabled; rerun passed. This was a local test/config mismatch, not a live security test.

- **NOT TESTED:** all 35 live evidence-matrix cases; SQL application, SQL preflight and role simulation; actual Supabase Auth/REST/RLS/Storage, signed URLs, email/reset, roles, MFA, rate limiting, deletion, auditing, cross-tenant AI/search, all six report-target kinds, real deployment, Search Console, security review, privacy, accessibility, load and backup restoration. The 35 case cards are manual instructions, not runnable coverage. The SQL proposal covers only selected assertions, and is itself unexecuted. Do not convert NOT TESTED to PASS based on this handoff.
- Safe evidence should include actual project reference, candidate full SHA, migration hashes, UTC time, independent reviewer, synthetic actors, target tenants, expected/observed status and affected rows, positive controls, restricted evidence URI and hash; exclude all credentials, headers, tokens, passwords, raw emails and content. See `docs/DISPOSABLE_EXECUTION.md`.

## Launch blockers and security risks

1. No proven relationship between `288d376` and the input; no independent SQL/security sign-off, verified project identity, authorized disposal or fresh-project confirmation. Migration steps are separately committed, so a failure can leave partial schema. Never apply to populated projects.
2. Seed-free configuration is a source safeguard, not an access control. Unknown Storage policies, privileged roles, grants, service-role bypass, function ownership and search paths remain potential exposure paths. The proposed empty-project and inventory scripts are unexecuted and incomplete; their review is mandatory.
3. No complete user-scoped test scripts/evidence for all 35 cases; an empty SELECT without an independently proven fixture or a privileged-role result is not proof of isolation. Expiry/revocation semantics for signed URLs require explicit design and real tests.
4. Missing institutional authority and no-email alumni route, enforced MFA, rate controls, robust auditing, complete account deletion and session lifecycle, privacy/retention and report deletion semantics. A feature that does not exist cannot be marked secure.
5. No demonstrated tenant-safe Storage, messaging, social, search or AI/citations; no live operational monitoring, incident response, legal/privacy, accessible-device, domain or asset rights review. No production-ready claim is warranted.

## Next exact steps and phase gate

1. Keep backend disabled; preserve feature freezes and do not accept personal data. Confirm full Git SHA and reconcile original input archive against the reviewed checkout. Record SHA-256 hashes and independent reviewer/security-owner approval.
2. An authorized owner independently confirms whether `fpiutvsyvoimmwxzejbo` is truly fresh, isolated and disposable, and approves teardown. Obtain database access through a protected operator channel, not this archive. If project or reviewer access is unavailable, stop; do not substitute an owner token for synthetic-user tests.
3. Review all migrations and test scripts, especially pre-001 Storage inventory, policy/role bypass, 003 dependency behavior and report/deletion conflict. Run the read-only empty-project gate only after independent approval, then apply 001→002→003 in order without seeds; stop on any error. Record version, hashes and partial-state remediation; do not blindly drop anything.
4. Develop and review actual user-scoped Auth/REST/Storage scripts for every applicable one of the 35 cases. Expand SQL coverage to all six report types, tenant directions and state transitions; use controlled synthetic identities, positive controls and owner-side affected-row checks. Execute and retain restricted, sanitized, hash-addressed evidence. Keep incomplete cases NOT TESTED and missing controls as launch blockers.
5. Implement missing account, authority, MFA, rate, audit, deletion and privacy controls; retest. Verify all feature freezes and, before enabling any feature, prove tenant isolation for direct URLs, files, posts, messages, search and AI citations.
6. Complete independent security/privacy/operations review, teardown and explicit phase sign-off. Stay in the foundation phase until all required controls and evidence pass; only then recommend a separately approved feature phase.
