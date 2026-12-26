# UniBuddy — production status

**Assessment:** 26 December 2026 (Asia/Dhaka). **Decision: NO-GO — not production-ready.** Current phase: security-verification foundation and UI consistency; no roadmap feature phase. This is a partial delivery, not completion of the requested 35 cases or image work. No claim of hacker-proof security.

## Baseline and repository comparison

The attached ZIP is the baseline; its SHA-256 is `15c78d9da7827a99356e5a27e18fe7b899d9e1a1dc30eb93c734c48030da08d7`. The earlier report's `11d477...` identifies its own predecessor, not this input. This delivery changes the runner's configured input-hash claim to the actual attached ZIP hash; the runner still does not independently hash the archive.

Commit `f310547c5ce9c2faf0e9c900d12d39a40678f124` was fetched read-only. Of 299 tracked files, 174 share paths with the 179 archive files and all 174 are byte-identical; 125 tracked paths exist only in the commit and 5 files exist only in the archive. `docs/REPOSITORY_ONLY_FILES_F310547.txt` lists all 125 exact candidate cleanup paths; none were imported or deleted. Path-only comparison does not establish whether a different deployment needs them; review deployment configuration, dependencies and ownership before deleting. Do not use legacy SQL. The output is an edited archive, not a Git commit, push, or deployment. Details: `docs/COMMIT_COMPARISON_F310547.txt`. The input report is retained at `docs/archive/previous-build/PRODUCTION_STATUS_input_15c78d9d.pdf`.

## Delivered this iteration

- Repaired footer wordmark padding that separated Uni from Buddy; aligned the demo footer with the common header mark. Renamed the floating control and its accessible label to Buddy on 51 HTML routes, made it visible on mobile, positioned it above the mobile bar with safe-area spacing and set it above ordinary content. Native top-layer dialogs sit above it; all custom modal stacking is not verified.
- Added reduced-motion-aware entry and menu motion plus card hover and press effects. Existing reveal behavior remains. Continuous gradient-flow and shimmer effects were not added; complete motion behavior and every interaction are not verified.
- Added `tests/shared-shell-regression.cjs`; exposed as `npm run test:shared-shell`. Updated the configured baseline hash in the partial probe and its two guides. No SQL, feature gate, server-side control or probe coverage was added. Backend remains disabled.
- Exact added/modified archive paths are in `docs/CHANGED_FILES_THIS_DELIVERY.txt`. Full test output is `docs/LOCAL_TEST_EVIDENCE_2026-12-26_UI.txt`.

## Tests and evidence

- **PASS — offline only:** 17 Python unit tests including mocked partial-probe transports and preflight smoke. They are not case-level live proof.
- **PASS — offline source preflight:** backend URL/key empty and disabled, automatic seeds off, no legacy SQL under the checked backend location, three migrations, 35 distinct matrix rows remain NOT TESTED, and a heuristic public-file secret-pattern scan. This is not a security audit.
- **PASS — local automated browser shell:** 408 combinations: 51 routes × light/dark × widths 320, 390, 768, 1440 at 844px high. Checks label, visibility, viewport bounds, fixed positioning, bar geometry, shared mark and wordmark padding, after scroll, with reduced motion enabled. This does not prove all screen sizes, safe-area device hardware, stacking contexts or modal behavior. Four home viewport screenshots (390/1440, light/dark) were visually inspected locally, not a full visual audit.
- **PASS — local `npm test`:** 408 route/theme/viewport loads, static and mocked client/account/schema/migration checks, asset references, host-aware local SEO behavior, dropdown, hierarchy and mocked account browser tests. No SQL or live authorization was executed. See log for exact results. The user-reported live home HTTP 200 was not rechecked.
- **NOT TESTED — all 35 live matrix cases:** no approved project/fixtures, real Auth/REST/Storage run, mail capture, privileged observer or security-review evidence. The 35 scenarios are not all executable; existing scripts cover only fragments. Matrix remains unchanged. No synthetic case is claimed to have passed. See `docs/SYNTHETIC_CASE_CARDS.md`, `docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv` and `docs/SYNTHETIC_EXTENDED_PROBES.md`.
- **NOT TESTED:** independent privacy/security/legal review, full secret audit, physical devices, comprehensive accessibility, performance/load, backup/restore, production domain, actual deployment and operations. No failed automated tests in this run; incomplete or unimplemented work is not a pass.

## Product, backend and safety status

- **Backend/database:** browser adapter disabled; URL and public key empty. Supabase project `fpiutvsyvoimmwxzejbo` / `https://fpiutvsyvoimmwxzejbo.supabase.co` is user-specified only; ownership, empty/disposable state and Free plan were not verified. No connection, credentials, SQL, migration or seed execution occurred. Migrations 001/002/003 propose university-keyed profiles, RLS and report binding; correctness, privileges, policies and cross-tenant isolation are unverified. No service-role key was requested or included.
- **Storage:** private bucket and frozen policies are proposals, not live evidence. Upload/download, signed-link expiry and revocation, malware scanning and tenant isolation are not established.
- **Accounts and authority:** email/password/reset and profile journeys are preview/scaffold. Edu-email verification, faculty verification, alumni without edu-email, server role checks, reauthentication and deletion are incomplete or unverified. MFA, reliable rate limits and restricted audit are not established. Never submit real student data to this preview.
- **AI:** Buddy and a deterministic local helper are previews, not a connected model; private retrieval, tenant isolation, citations and safety are unverified. **Payments:** preview/roadmap, no verified provider or ledger. **Moderation:** preview/schema, no verified operational reviewer workflow. **Messaging/social/events:** preview/schema, no verified delivery or tenant privacy.
- **Domain and discovery:** site URL, DNS, TLS, actual deployment, live sitemap/robots, indexing and Search Console ownership/submission NOT TESTED. Local host-aware canonical/robots checks passed; robots is not access control.
- **UI and catalogue:** one early-preview notice per source page and locally tested common shell. Faculty/university catalogue is static and not independently confirmed by institutional authorities. Responsive claims are limited to tested emulator sizes; no claim of industry-level completeness.

## Assets and placement

No images were generated or replaced this iteration; the requested unique premium rounded 3D scenes remain incomplete and image rights/provenance require review. The existing archive's placements: `assets/abstract-campus-animation.svg` home hero; `assets/generated/hero.svg` welcome; `library.svg` courses; `upload.svg` upload; `community.svg` community; `alumni.svg` alumni; `ai.svg` home/AI; `empty-state.svg` home library. The AI scene is reused, so uniqueness is not satisfied. Brand: `assets/brand/unibuddy-icon.svg` header/footer, `unibuddy-logo.svg` source, `assets/icon.svg` favicon and `brand/icon-192.png`/`icon-512.png` manifest. `docs/ASSET_MANIFEST.md` lists full paths and provenance caveats; no assertion that current images meet every subject/style requirement.

## Launch blockers and next exact steps

1. Keep backend and private features off. Independently review the three migration sources, grants, RLS, functions, ownership, report/deletion behavior and pre-existing Storage policies before any SQL. Audit secrets and obtain security/privacy/legal review.
2. The owner must verify a fresh isolated disposable project, approved teardown, synthetic-only fixtures and restricted evidence location. Inventory existing project state first; never wipe or change an unknown environment. Provide only public client keys and synthetic credentials through a secure channel; never a service-role key to the browser.
3. Complete the missing executable account/email/session, authority/role/abuse, bidirectional row mutation and storage/signing cases with positive controls, independent before/after state and safe cleanup. Some scenarios require product controls or human approval, not just HTTP calls. Review any mutation script before use.
4. Only after approval, apply reviewed migrations to the isolated fixture project, run tests and collect sanitized expected/observed results, controls, timestamps, candidate/migration hashes, tester/reviewer and restricted evidence references. Keep each case NOT TESTED until complete live evidence is reviewed. Stop and remediate anomalies.
5. Finish unique approved image generation/integration, remaining requested motion, route/state/accessibility and physical-device QA, and validate the deployment, domain, sitemap, robots and Search Console. Obtain rights and institutional provenance. Reassess readiness only after security, recovery, monitoring, moderation and operations are verified.
