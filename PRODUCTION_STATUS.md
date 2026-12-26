# UniBuddy — Production status

**Assessment:** 26 December 2026 (Asia/Dhaka)  
**Decision: NO-GO. Nothing is certified production-ready.**  
**Current phase:** blocking migration-design remediation and independent review; not a new feature phase.  
**Evidence boundary:** source edits and local static/mocked/browser checks only. No database migration, Supabase/Auth/Storage API, email, real-user, or production deployment test was run. All 35 live evidence-matrix cases remain NOT TESTED. No claim of hacker-proof security is made.

## Executive summary

This handoff adds a third proposed migration for tenant-scoped profiles, report-target integrity, stricter post-revocation delete policy, and a fail-closed Storage-policy preflight. It also unifies the UniBuddy name and a redesigned icon across header, footer, favicon, and app icons. These are **source changes**, not evidence of runtime security. Trusted institutional authority, admin MFA, rate limiting, deletion and other account lifecycle controls remain unimplemented or unverified. Keep the experimental backend flag false, public Supabase settings empty, and feature grants frozen. Do not use real data or deploy the migrations.

The user reports pushed commit `b09d01f`. The supplied archive has no `.git` metadata, so the commit and its relationship to the archive cannot be independently verified. Input ZIP SHA-256: `d83c5bc652a1031f0ede123f5e23a56491738fc6d350b146c5edb739a0a8f065`. Compare against a verified checkout before independent review.

## What changed in this handoff

- Added `backend/supabase/migrations/202612260003_migration_findings.sql`. For a new, empty disposable project only, it replaces the former global profile with a private `(university_id,user_id)` profile bound to membership, removes the global Auth signup profile trigger, and defines self/active-membership RLS and narrow column grants. Profiles are not created at signup; a permitted member can create a per-university profile. Directory RPC is revoked pending an opt-in workflow. This is not a migration of existing user data: it intentionally aborts if Auth users, profiles, or reports exist.
- The same migration binds all six report kinds to actual matching-tenant records through generated type-specific columns and composite foreign keys. Wrong-type, missing and cross-tenant targets are intended to fail even for trusted inserts. Existing report grants remain revoked. Foreign-key deletion restrictions mean retention and account-deletion design must be resolved before reports can be enabled.
- Added a fail-closed preflight that aborts when **any** `storage.objects` policy exists or `ub-private` is public. It does not remove unknown policies, audit non-Storage privileges, or make an existing project safe. Replaced three owner-delete policies with active-membership checks; affected feature grants remain revoked.
- Added a tenant filter to the preview client’s social profile lookup. Social access and the member directory remain frozen; no social/profile feature is newly enabled.
- Added source assertions in `tests/migration-findings-check.cjs`; extended the disposable SQL proposal with tenant profiles and example valid, cross-tenant, and wrong-type report checks. These tests do not cover every report kind or prove SQL execution. Updated the reference in the 35-case matrix without changing any outcome.
- Replaced the inline header/footer icon with one shared, redesigned SVG mark, removed the whitespace inside the rendered UniBuddy wordmark, and regenerated favicon and PWA icon derivatives. The single early-preview notice on the home page remains directly below the header. Existing roadmap, floating Buddy AI, static catalogue, responsive controls and preview pages remain.

### Key changed files

- New: `backend/supabase/migrations/202612260003_migration_findings.sql`, `tests/migration-findings-check.cjs`, and `docs/LOCAL_TEST_EVIDENCE_2026-12-26_FOUNDATION.txt`.
- Updated: `backend/supabase/tests/tenant_isolation.sql`, `public/assets/backend-client.js`, `package.json`, `public/assets/update.css`, all 51 HTML route files containing shared branding, and `public/assets/icon.svg`, `public/assets/brand/unibuddy-icon.svg`, `unibuddy-logo.svg`, `icon-192.png`, `icon-512.png`.
- Updated handoff material: `PRODUCTION_STATUS.md`, `PRODUCTION_STATUS.pdf`, `README.md`, `backend/README.md`, `docs/ASSET_MANIFEST.md`, `docs/INDEPENDENT_MIGRATION_REVIEW_READINESS.md`, `docs/SECURE_FOUNDATION_LIVE_VERIFICATION_PLAN.md`, and `docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv`. Historical sections in the review and prior test evidence describe the earlier state; current status is this document.
- Canonical migrations 001 and 002 were not modified. Original archive content, legacy material and unverified catalogue remain. Do not apply archived legacy SQL.

### Migration fingerprints

- `202612260001_unibuddy_core.sql`: `1db5d6c2538f5f53798d25b845f3f00bb9794ba41cab07064d6a57145ad62579`
- `202612260002_account_isolation.sql`: `00b4c55ca250055f8e4196ea18f8ff827c7e49cbfb953d20efd5a213b5eebb1a`
- `202612260003_migration_findings.sql`: `93cd687469cfa5595200f8c6f7bef77f88dad4d34ca76087de3b4ff327fa3b14`

These hashes identify files in this handoff, not a human approval, validated Git revision, successful migration or database state.

## Secure accounts and university isolation

- **Edu-mail and password login/reset — scaffold, NOT LIVE TESTED.** Auth adapter and confirmation/domain eligibility appear in source. Actual confirmation delivery, email changes, recovery, token expiry, redirects, password defenses and revoked-domain behavior have not been verified. A university mailbox proves mailbox control, not student, teacher or alumni status.
- **Profile fields and roles — partial source only.** Student/faculty/alumni request UI contains university, faculty, department, program and joining/passing years. Server-side eligibility/hierarchy checks are proposed; a request does not itself grant a role. Privileged approval, role anti-escalation, data persistence and the full private profile workflow have not been tested in a live service. Students must never self-promote to teacher/admin.
- **Teacher/faculty and alumni authority — NOT OPERATIONAL.** Independent institutional and departmental verification, designated reviewers, moderation owners, evidence handling, appeals and change/revocation ownership are missing. No alumni path without university email exists. Institutional email domains and faculties, departments, degrees and courses must be independently verified; imported catalogue records are not authority.
- **Admin MFA, rate limits and abuse response — NOT IMPLEMENTED/VERIFIED.** A working administrative service must enforce MFA and recent authentication server-side, support controlled recovery, and provide tested rate limits, alerts and abuse procedures. A frontend checkbox is not enforcement.
- **Deletion, sessions and privacy — INCOMPLETE.** No full reauthenticated deletion across Auth, profiles, memberships, content, Storage, third parties and retained backups is implemented. No tested export, retention, privacy-preference/consent, session inventory/revocation, or email-change lifecycle exists. Browser-held session tokens are accessible to same-origin JavaScript; XSS and session handling require review. New profile RLS and directory default-off are source proposals, not a privacy certification.
- **Audit — MINIMAL SOURCE ONLY.** Membership/request trigger records a limited event but privileged automation can have no `auth.uid()` actor; tamper-resistant external retention, verified actor attribution, correlation, alerting, access review and complete Auth/admin/Storage coverage are absent.
- **Tenant enforcement — NOT VERIFIED.** The new profile and report constraints are unexecuted. Full table/view/RPC/function/grant and bucket/policy inventory, role/owner bypass, search-path and default-privilege review is required. No live A→B or B→A read/write denial has been established for private rows, files, guessed links, signed URLs, messages, posts, searches, snippets, AI output or citations. Public/common pages and permitted per-user university destinations are not comprehensively implemented or tested.
- **Storage — FROZEN, NOT VERIFIED.** Named access policies were removed in migration 002; migration 003 rejects any remaining object policy rather than deleting it. Review all buckets, policies and grants in the actual disposable project. Uploads, signed links, malware scanning, quotas, ownership, retention, deletion and cross-tenant Storage behavior have no live evidence.

## Feature, operations and asset status

- **Backend:** source-only Supabase adapter, feature gate disabled, public config empty. No deployed service confirmed.
- **Database:** three migration proposals, first two unchanged and third not executed. No PostgreSQL syntax/runtime verification, deployed schema inventory or independent human sign-off. Existing project upgrade/backfill is not designed.
- **Storage:** private-bucket design and frozen feature only, not live validated.
- **AI / Buddy:** floating entry and local deterministic helper are preview/demo; no live model, tenant-aware retrieval, private citations, safety evaluation or data controls.
- **Payments / earnings:** roadmap/preview only; no payment provider, checkout, ledger, payout, KYC, refund or legal/tax validation.
- **Moderation:** preview and frozen reports schema; no operational trusted queue, ownership, appeals or enforcement.
- **Messaging / social:** frontend and schema preview; client grants frozen; no live delivery, attachment, retention or isolation validation.
- **Files / courses:** static catalogue and illustrations retained. Actual upload, download, file rights, scanning and institutional authority remain unverified. Real private files must never be put in public assets.
- **Common/university pages:** public static preview and AIUB sample catalogue remain. Institution-specific authenticated destinations and authoritative hierarchy need implementation and testing.
- **Domain / DNS / TLS:** no production domain or deployment evidence supplied; NOT TESTED.
- **Sitemap / robots:** build script can generate domain-specific outputs from `SITE_URL`; production host, generated files, indexability and redirects NOT TESTED. Robots rules are not an access control.
- **Search Console:** ownership, sitemap submission and indexing checks NOT TESTED.
- **Assets:** `public/assets/brand/unibuddy-icon.svg` is the shared header/footer source; `public/assets/icon.svg` is the matching favicon; 192/512 PNG derivatives are manifest icons; `unibuddy-logo.svg` is matching source artwork. `abstract-campus-animation.svg` is the home hero; `generated/hero.svg`, `library.svg`, `upload.svg`, `community.svg`, `alumni.svg`, `ai.svg` and `empty-state.svg` remain placed as documented in `docs/ASSET_MANIFEST.md`. Ownership, licensing and catalogue redistribution rights require verification before launch.

## Tests and evidence

**PASS — local suite:** `npm test` with a local preview server, exit 0. Detailed console output is in `docs/LOCAL_TEST_EVIDENCE_2026-12-26_FOUNDATION.txt`. API and account tests use mocks; schema and migration-finding tests inspect text; asset checks cover 51 routes; host/domain checks are local; browser checks load 408 route/theme/viewport combinations and report zero scripted issues; dropdown, hierarchy and mocked account-browser checks passed. These checks cannot establish SQL syntax, RLS, service security, real DNS or accessibility on all devices.

**PASS — local source inspection:** Backend gate remains off and public URL/key values empty; all 35 matrix outcomes remain `NOT TESTED`. Four desktop/mobile screenshots of the home header and footer were inspected locally. This is not a comprehensive visual or accessibility audit.

**FAIL — local screenshot setup, corrected:** an initial manual screenshot command used `/usr/bin/chromium`, which did not exist. Repeated with `/usr/local/bin/chromium`; captures completed. This was a tooling-path error, not a security test.

**NOT TESTED:** Actual migration apply, PostgreSQL/Storage policies, all six report kinds and edge cases, synthetic Auth and RLS, live HTTP/Storage, signed URLs, independent security review, account deletion, MFA, abuse controls, audit retention, cross-tenant AI/search/citations, production deployment, live SEO, backup/restore, accessibility and load. The proposed SQL test has not been executed. The 35-case matrix is still a blank plan, not 35 passes.

## Launch blockers and security risks

1. Migration 003 and all prior SQL lack runtime validation and independent human review; source checks do not establish correct RLS, grants or protection against service-role bypass.
2. Archive provenance and `b09d01f` are unverified. Migration 003 is unsafe for populated projects and deliberately aborts; a separately designed, reversible, privacy-reviewed backfill is needed for any existing database.
3. Report references can prevent target/profile deletion. Retention, legal holds, cascading behavior, deleted-object handling and privacy conflicts must be resolved before reports or account deletion are enabled.
4. Storage preflight is deliberately restrictive but cannot audit other grants, APIs, privileged roles or service keys. Unexpected policies must be investigated, not blindly dropped.
5. Trusted authority, alternate alumni route, MFA, rate limiting, complete audit, privacy/export and actual account deletion remain missing. Email confirmation is not institutional role verification.
6. No live cross-university denial, private file access, search/AI isolation, domain, monitoring, incident response, legal, accessibility, asset-license or backup evidence exists.

## Exact next steps and phase gate

1. Keep the backend disabled and do not accept personal data. Reconcile a verifiable checkout of `b09d01f` against the input archive and hash the complete candidate, migrations, seeds and tests.
2. Have an independent PostgreSQL/Supabase reviewer examine all three exact migrations, especially 003 dependency/drop behavior, composite report constraints and deletion conflicts, profile onboarding, RLS/grants, policy inventory, function ownership/search paths, Auth trigger removal and privileged actor audit. Fix issues before applying anything. Design a separate migration and rollback if a populated environment ever needs upgrading.
3. Only after review, set up a fresh isolated disposable Supabase project with no users, objects or unknown Storage policies; use synthetic identities and controlled test inboxes. Apply 001 → 002 → 003 before any users or traffic. Stop on any preflight failure; inspect rather than remove unknown policies. Capture database versions and exact hashes.
4. Run expanded SQL plus user-scoped HTTP/Auth/Storage tests in both tenant directions, including every report type, missing/deleted/wrong-tenant targets, pending/suspended/revoked users, role escalation, direct/guessed paths and signed-link lifecycles. Record results and affected-row checks in the 35-case matrix; retain redacted reproducible evidence. Do not use privileged credentials as proof of user authorization.
5. Implement trusted institutional/departmental verification, a safe no-university-email alumni route, admin MFA, abuse/rate controls, external audit, privacy preferences, reauthentication, session revocation and complete account deletion. Test each in the disposable environment and resolve retention conflicts.
6. Complete independent security/privacy review, operational readiness and security-owner sign-off. Only after all foundation exit criteria and relevant evidence pass should the next feature phase be considered. Until then: **NO-GO; no feature phase and no production-ready claim.**
