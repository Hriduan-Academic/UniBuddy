# Block 6 contract hardening (uni135 increment 1)

Backend disabled, all feature flags false, status NO-GO. Nothing here is
mounted or connected. Hosted disposable QA isolation rerun is still
required before any real user, upload or admin action.

## Shipped this increment

- `backend/hardening/contracts.cjs`: pure synthetic server decisions.
  - `forceTrustFields`: client status, official, rights lane, tenant,
    owner, scan and moderation values are stripped and replaced from the
    verified session. Files start quarantined, link-only starts pending
    amber, official always false.
  - `quarantineGate`: promotion only from `ub-quarantine` with sniffed
    type, 50 MB cap, archive entry and expansion caps, nested archive
    denial, trusted scanner attestation bound to resource and checksum,
    clean verdict, and a same-tenant reviewer who is not the owner.
  - `adminAllowlist`: allowlisted actions only, server-verified admin or
    moderator role, MFA AAL2, fresh authentication within 10 minutes,
    audit event on every denial. Client-stored role is never read.
- `tests/block6-hardening-check.cjs`: gate for forged trust fields,
  quarantine abuse cases and admin denials, plus proposal and flag checks.
- `backend/supabase/proposals/202612310006_isolation_workflows_REVIEW_DO_NOT_APPLY.sql`:
  migration 006 review pack. DO NOT APPLY. It carries membership and
  alumni review, deletion workflow, admin MFA step-up, tenant-scoped
  search, upload quarantine with scan-gated promotion and client
  trust-field removal, rehearsed locally 35/35 synthetic.

## Decision records

- Signed URL revocation: server-mediated download with live revocation
  recheck is the required design before pilot; a bare 120-second expiry
  window alone is not accepted for withdrawn or suspended content.
  Access version bumps on suspension, withdrawal, deletion and role
  change. Implementation lands with storage wiring, not this increment.
- Scanner attestation identity is a trusted server identity only. A
  client, reviewer or owner can never attest a clean scan.
- Admin actions are RPC-only through the allowlist. No direct table
  writes from any client, admin routes included.

## Next

- Uni136 increment 2: moderation, appeals, lifecycle, quota and
  withdraw contracts plus tests.
- Uni137 increment 3: export, deletion, password, edu-domain, CORS,
  health and token handling contracts plus tests.
- Block 5 hosted QA rerun when founder disposable project inputs land.
