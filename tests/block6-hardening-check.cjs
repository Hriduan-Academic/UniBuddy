'use strict';
/* Block 6 increment 1 gate: trust fields, quarantine, admin allowlist.
   Synthetic only, backend flags off, nothing mounted. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { forceTrustFields, quarantineGate, adminAllowlist, ADMIN_ACTIONS } =
  require('../backend/hardening/contracts.cjs');
let n = 0; const ok = (cond, msg) => { assert(cond, msg); n++; };
const session = { signedIn: true, userId: 'u1', universityId: 'aiub', role: 'student' };

// Forged trust fields normalise server-side.
let r = forceTrustFields(session, { title: 'Notes', status: 'approved',
  official: true, rights_lane: 'green', universityId: 'other', ownerId: 'u9',
  scanStatus: 'clean', moderation_status: 'approved', approved_by: 'u9' });
ok(r.allowed && r.row.status === 'quarantined', 'forged approved quarantined');
ok(r.row.official === false, 'forged official cleared');
ok(r.row.universityId === 'aiub' && r.row.ownerId === 'u1', 'tenant and owner from session');
ok(r.row.scanStatus === 'pending' && r.row.approvedBy === null, 'scan and approver reset');
ok(r.stripped.length >= 7, 'stripped fields reported');
r = forceTrustFields(session, { title: 'Book link', rightsChoice: 'link_only', status: 'approved' });
ok(r.row.status === 'pending' && r.row.rightsLane === 'amber', 'link only pending amber');
ok(!forceTrustFields({ signedIn: false }, {}).allowed, 'signed out denied');
ok(!forceTrustFields(null, { status: 'approved' }).allowed, 'no session denied');

// Quarantine gate: one clean path, every abuse denied.
const file = { id: 'r1', ownerId: 'u1', universityId: 'aiub', bucket: 'ub-quarantine',
  status: 'quarantined', sniffedType: 'application/pdf', sizeBytes: 1024, checksum: 'abc' };
const att = { scannerIdentity: 'trusted_scanner', resourceId: 'r1', checksum: 'abc', verdict: 'clean' };
const reviewer = { signedIn: true, userId: 'u2', universityId: 'aiub', role: 'moderator' };
ok(quarantineGate(file, att, reviewer).allowed, 'clean promotion allowed');
ok(quarantineGate({ ...file, bucket: 'ub-private' }, att, reviewer).reason === 'quarantine_bucket_only', 'direct private denied');
ok(quarantineGate({ ...file, sniffedType: 'application/x-msdownload' }, att, reviewer).reason === 'sniffed_type', 'spoofed type denied');
ok(quarantineGate({ ...file, sizeBytes: 51 * 1024 * 1024 }, att, reviewer).reason === 'file_size', 'oversized denied');
ok(quarantineGate({ ...file, archive: { entries: 501, expansionRatio: 2 } }, att, reviewer).reason === 'archive_entries', 'archive entries denied');
ok(quarantineGate({ ...file, archive: { entries: 2, expansionRatio: 101 } }, att, reviewer).reason === 'archive_expansion', 'zip bomb denied');
ok(quarantineGate({ ...file, archive: { entries: 2, expansionRatio: 2, nestedArchive: true } }, att, reviewer).reason === 'nested_archive', 'nested archive denied');
ok(quarantineGate(file, { ...att, scannerIdentity: 'client' }, reviewer).reason === 'attestation_identity', 'client attestation denied');
ok(quarantineGate(file, { ...att, checksum: 'zzz' }, reviewer).reason === 'attestation_mismatch', 'checksum mismatch denied');
ok(quarantineGate(file, { ...att, verdict: 'infected' }, reviewer).reason === 'scan_not_clean', 'infected denied');
ok(quarantineGate(file, {}, reviewer).allowed === false, 'missing attestation denied');
ok(quarantineGate(file, att, { ...reviewer, userId: 'u1' }).reason === 'owner_self_promotion', 'self promotion denied');
ok(quarantineGate(file, att, { ...reviewer, universityId: 'other' }).reason === 'cross_tenant_review', 'cross tenant denied');
ok(quarantineGate(file, att, { ...reviewer, role: 'student' }).reason === 'reviewer_role', 'student reviewer denied');

// Admin allowlist: role, MFA AAL2, fresh auth, audit on denial.
const now = 1000000000000;
const admin = { signedIn: true, userId: 'a1', universityId: 'aiub',
  serverRole: 'university_admin', aal: 'aal2', mfaVerified: true, freshAuthAt: now - 60000 };
ok(adminAllowlist(admin, 'content_moderate', now).allowed, 'admin allowed');
for (const action of ADMIN_ACTIONS) ok(adminAllowlist(admin, action, now).allowed, 'allowlisted ' + action);
ok(adminAllowlist(admin, 'delete_everything', now).reason === 'action_not_allowlisted', 'unknown action denied');
ok(adminAllowlist({ ...admin, serverRole: 'student', role: 'university_admin' }, 'takedown', now).reason === 'admin_role_required', 'client role ignored');
ok(adminAllowlist({ ...admin, aal: 'aal1' }, 'takedown', now).reason === 'mfa_required', 'aal1 denied');
ok(adminAllowlist({ ...admin, mfaVerified: false }, 'takedown', now).reason === 'mfa_required', 'no mfa denied');
ok(adminAllowlist({ ...admin, freshAuthAt: now - 11 * 60 * 1000 }, 'takedown', now).reason === 'fresh_auth_required', 'stale auth denied');
ok(adminAllowlist(admin, 'nope', now).audit.type === 'admin_action_denied', 'denial audited');

// Migration 006 review proposal present, clearly do-not-apply, flags off.
const proposal = fs.readFileSync(path.join(__dirname, '..', 'backend', 'supabase',
  'proposals', '202612310006_isolation_workflows_REVIEW_DO_NOT_APPLY.sql'), 'utf8');
ok(proposal.includes('DO NOT APPLY'), 'proposal marked do not apply');
ok(proposal.includes('ub-quarantine'), 'proposal has quarantine bucket');
ok(proposal.includes('revoke insert (status, rights_lane)'), 'proposal revokes trust columns');
const config = fs.readFileSync(path.join(__dirname, '..', 'assets', 'config.js'), 'utf8');
ok(config.includes('enableExperimentalBackend: false'), 'backend flag off');
console.log(`block6-hardening ${n}/${n} PASS`);
