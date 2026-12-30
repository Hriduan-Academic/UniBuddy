'use strict';
/* UniBuddy Block 6 contract hardening increment 1 (uni135).
   Pure synthetic logic, NOT mounted, no network, no credentials, no real
   files or users. Backend flags stay off and status stays NO-GO until the
   hosted disposable QA isolation rerun passes. These functions define the
   exact server decisions for trust fields, quarantine promotion and admin
   actions; database grants, guard triggers and row level security in the
   migration 006 review proposal remain the authority once connected. */

const TRUST_FIELDS = ['status','official','rights_lane','rightsLane',
  'university_id','universityId','owner_id','ownerId','moderation_status',
  'moderationStatus','scan_status','scanStatus','approved_by','approvedBy',
  'access_version','accessVersion'];
const ADMIN_ACTIONS = ['membership_review','alumni_review','content_moderate',
  'appeal_review','takedown','account_suspend','catalogue_correct',
  'audit_read'];
const ADMIN_ROLES = ['university_admin','moderator'];
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_ARCHIVE_ENTRIES = 500;
const MAX_ARCHIVE_EXPANSION_RATIO = 100;
const SNIFFED_TYPES = ['application/pdf','image/jpeg','image/png','image/webp',
  'text/plain','application/zip',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'video/mp4','video/webm'];
const FRESH_AUTH_MS = 10 * 60 * 1000;

const signedIn = s => Boolean(s && s.signedIn && s.userId && s.universityId);

// Server-forced trust fields: a client may describe its own work, never its
// trust state. Forged approved, official, tenant, owner, rights lane, scan
// or moderation values are stripped and replaced from the verified session.
// File resources start quarantined; link-only resources start pending in
// the amber lane, matching migration 006 guard-trigger behaviour.
function forceTrustFields(session, input) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const src = input || {};
  const clean = {};
  for (const [key, value] of Object.entries(src)) {
    if (!TRUST_FIELDS.includes(key)) clean[key] = value;
  }
  const linkOnly = clean.rightsChoice === 'link_only' || clean.rights_choice === 'link_only';
  clean.universityId = session.universityId;
  clean.ownerId = session.userId;
  clean.official = false;
  clean.status = linkOnly ? 'pending' : 'quarantined';
  clean.rightsLane = linkOnly ? 'amber' : 'green';
  clean.scanStatus = 'pending';
  clean.moderationStatus = 'unreviewed';
  clean.approvedBy = null;
  return { allowed: true, row: clean,
    stripped: TRUST_FIELDS.filter(f => f in src) };
}

// Quarantine gate: promotion out of ub-quarantine needs every condition at
// once. Direct ub-private upload, browser MIME without byte sniffing,
// missing or untrusted scanner attestation, infected scan, oversized file,
// archive abuse, owner self-promotion and cross-tenant review all deny.
function quarantineGate(file, attestation, reviewer) {
  const f = file || {}; const a = attestation || {}; const r = reviewer || {};
  if (f.bucket !== 'ub-quarantine') return { allowed: false, reason: 'quarantine_bucket_only' };
  if (f.status !== 'quarantined') return { allowed: false, reason: 'not_quarantined' };
  if (!SNIFFED_TYPES.includes(f.sniffedType)) return { allowed: false, reason: 'sniffed_type' };
  if (!(Number(f.sizeBytes) > 0) || Number(f.sizeBytes) > MAX_FILE_BYTES) {
    return { allowed: false, reason: 'file_size' };
  }
  if (f.archive) {
    if (Number(f.archive.entries) > MAX_ARCHIVE_ENTRIES) return { allowed: false, reason: 'archive_entries' };
    if (Number(f.archive.expansionRatio) > MAX_ARCHIVE_EXPANSION_RATIO) {
      return { allowed: false, reason: 'archive_expansion' };
    }
    if (f.archive.nestedArchive === true) return { allowed: false, reason: 'nested_archive' };
  }
  if (a.scannerIdentity !== 'trusted_scanner') return { allowed: false, reason: 'attestation_identity' };
  if (a.resourceId !== f.id || a.checksum !== f.checksum || !f.checksum) {
    return { allowed: false, reason: 'attestation_mismatch' };
  }
  if (a.verdict !== 'clean') return { allowed: false, reason: 'scan_not_clean' };
  if (!signedIn(r)) return { allowed: false, reason: 'reviewer_signed_out' };
  if (r.userId === f.ownerId) return { allowed: false, reason: 'owner_self_promotion' };
  if (r.universityId !== f.universityId) return { allowed: false, reason: 'cross_tenant_review' };
  if (!ADMIN_ROLES.includes(r.role) && r.role !== 'teacher') {
    return { allowed: false, reason: 'reviewer_role' };
  }
  return { allowed: true, nextStatus: 'pending', targetBucket: 'ub-private',
    steps: ['verify_attestation','move_bytes','verify_checksum','mark_pending','audit'] };
}

// Admin allowlist: server-verified role only, action must be allowlisted,
// MFA AAL2 plus fresh authentication within 10 minutes. Client-stored role
// is never read. Every decision carries an audit event, denials included.
function adminAllowlist(session, action, nowMs = Date.now()) {
  const deny = reason => ({ allowed: false, reason,
    audit: { type: 'admin_action_denied', action: String(action || ''), reason } });
  if (!signedIn(session)) return deny('signed_out');
  if (!ADMIN_ACTIONS.includes(action)) return deny('action_not_allowlisted');
  if (!ADMIN_ROLES.includes(session.serverRole)) return deny('admin_role_required');
  if (session.aal !== 'aal2' || session.mfaVerified !== true) return deny('mfa_required');
  if (!(Number(session.freshAuthAt) > 0) || nowMs - Number(session.freshAuthAt) > FRESH_AUTH_MS) {
    return deny('fresh_auth_required');
  }
  return { allowed: true,
    audit: { type: 'admin_action_allowed', action, userId: session.userId,
      universityId: session.universityId } };
}

/* Increment 2 (uni136): moderation, appeals, lifecycle, rights, quota,
   withdraw. Same synthetic, unmounted, flags-off status as increment 1. */

const REPORT_REASONS = ['spam','harassment','copyright','exam_leak',
  'assignment_selling','impersonation','privacy','unsafe_content','other'];
const MODERATION_ACTIONS = ['approve','reject','remove','restrict','dismiss_report'];
const LIFECYCLE = {
  quarantined: ['pending','rejected','withdrawn','removed'],
  pending: ['approved','rejected','withdrawn','removed'],
  approved: ['withdrawn','removed','expired'],
  rejected: ['removed','expired'],
  withdrawn: ['removed','expired'],
  removed: ['expired'],
  expired: [],
};
const RIGHTS_LANES = {
  own_work: 'green',
  teacher_material: 'amber',
  library_link: 'amber',
  publisher_material: 'denied_upload',
};
const QUOTA = { perUserHourlyUploads: 20, perUserTotalBytes: 500 * 1024 * 1024,
  perTenantHourlyUploads: 2000, perTenantTotalBytes: 50 * 1024 * 1024 * 1024 };

// Report intake: signed-in same-tenant reporter, known reason only.
// Exam-leak and assignment-selling are first-class ban reasons.
function reportIntake(session, report) {
  const rep = report || {};
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (!REPORT_REASONS.includes(rep.reason)) return { allowed: false, reason: 'unknown_reason' };
  if (!rep.targetId || rep.targetUniversityId !== session.universityId) {
    return { allowed: false, reason: 'cross_tenant_report' };
  }
  if (rep.targetOwnerId === session.userId) return { allowed: false, reason: 'self_report' };
  return { allowed: true, queue: 'moderation', rule: rep.reason,
    priority: ['exam_leak','assignment_selling','privacy'].includes(rep.reason) ? 'high' : 'normal',
    audit: { type: 'report_filed', rule: rep.reason, universityId: session.universityId } };
}

// Moderation action: server role, same tenant, rule-linked, never own
// content, every decision audited with the rule that justified it.
function moderationAction(session, target, action, rule) {
  const t = target || {};
  const deny = reason => ({ allowed: false, reason,
    audit: { type: 'moderation_denied', action: String(action || ''), reason } });
  if (!signedIn(session)) return deny('signed_out');
  if (!ADMIN_ROLES.includes(session.serverRole)) return deny('moderator_role_required');
  if (!MODERATION_ACTIONS.includes(action)) return deny('unknown_action');
  if (!REPORT_REASONS.includes(rule)) return deny('rule_required');
  if (t.universityId !== session.universityId) return deny('cross_tenant_moderation');
  if (t.ownerId === session.userId) return deny('own_content_moderation');
  return { allowed: true, action, rule,
    audit: { type: 'moderation_action', action, rule,
      moderatorId: session.userId, universityId: session.universityId } };
}

// Appeal review: reviewer must differ from the original moderator, same
// tenant, server role. Uphold or overturn only, both audited.
function appealReview(session, appeal, decision) {
  const a = appeal || {};
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (!ADMIN_ROLES.includes(session.serverRole)) return { allowed: false, reason: 'moderator_role_required' };
  if (!['uphold','overturn'].includes(decision)) return { allowed: false, reason: 'unknown_decision' };
  if (a.universityId !== session.universityId) return { allowed: false, reason: 'cross_tenant_appeal' };
  if (a.originalModeratorId === session.userId) return { allowed: false, reason: 'same_reviewer_appeal' };
  if (a.appellantId === session.userId) return { allowed: false, reason: 'own_appeal_review' };
  return { allowed: true, decision,
    audit: { type: 'appeal_reviewed', decision, reviewerId: session.userId,
      universityId: session.universityId } };
}

// Lifecycle: only listed transitions, every transition audited. Terminal
// expired never reopens; approved can never return to pending directly.
function lifecycleTransition(from, to) {
  if (!Object.prototype.hasOwnProperty.call(LIFECYCLE, from)) {
    return { allowed: false, reason: 'unknown_state' };
  }
  if (!LIFECYCLE[from].includes(to)) return { allowed: false, reason: 'illegal_transition' };
  return { allowed: true, from, to,
    audit: { type: 'lifecycle_transition', from, to } };
}

// Rights lane: declared source decides the lane server-side. Publisher
// material upload is denied outright; takedown path is always recorded.
function rightsLane(declaredSource) {
  const lane = RIGHTS_LANES[declaredSource];
  if (!lane) return { allowed: false, reason: 'unknown_rights_source' };
  if (lane === 'denied_upload') {
    return { allowed: false, reason: 'publisher_material_denied', lane,
      takedownPath: 'rights_holder_notice' };
  }
  return { allowed: true, lane, takedownPath: 'rights_holder_notice' };
}

// Quota: per user and per tenant, hourly uploads and total bytes.
// Counters are server values; client-supplied usage is never read here.
function quotaCheck(usage, incomingBytes) {
  const u = usage || {};
  const bytes = Number(incomingBytes);
  if (!(bytes > 0) || bytes > MAX_FILE_BYTES) return { allowed: false, reason: 'file_size' };
  if (Number(u.userHourlyUploads) >= QUOTA.perUserHourlyUploads) {
    return { allowed: false, reason: 'user_hourly_quota' };
  }
  if (Number(u.userTotalBytes) + bytes > QUOTA.perUserTotalBytes) {
    return { allowed: false, reason: 'user_total_quota' };
  }
  if (Number(u.tenantHourlyUploads) >= QUOTA.perTenantHourlyUploads) {
    return { allowed: false, reason: 'tenant_hourly_quota' };
  }
  if (Number(u.tenantTotalBytes) + bytes > QUOTA.perTenantTotalBytes) {
    return { allowed: false, reason: 'tenant_total_quota' };
  }
  return { allowed: true };
}

// Withdraw: owner or same-tenant moderator only. Listing removed at
// once, access_version bumped so signed URLs die, byte erasure scheduled,
// audit stub kept. Already withdrawn or removed content cannot re-withdraw.
function withdrawResource(session, resource) {
  const res = resource || {};
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (res.universityId !== session.universityId) return { allowed: false, reason: 'cross_tenant_withdraw' };
  const isOwner = res.ownerId === session.userId;
  if (!isOwner && !ADMIN_ROLES.includes(session.serverRole)) {
    return { allowed: false, reason: 'withdraw_not_permitted' };
  }
  if (!['quarantined','pending','approved'].includes(res.status)) {
    return { allowed: false, reason: 'not_withdrawable' };
  }
  return { allowed: true, nextStatus: 'withdrawn', listingRemoved: true,
    accessVersionBump: true, scheduleByteErasure: true, keepAuditStub: true,
    audit: { type: 'resource_withdrawn', byOwner: isOwner,
      universityId: session.universityId } };
}

module.exports = { forceTrustFields, quarantineGate, adminAllowlist,
  reportIntake, moderationAction, appealReview, lifecycleTransition,
  rightsLane, quotaCheck, withdrawResource,
  TRUST_FIELDS, ADMIN_ACTIONS, ADMIN_ROLES, MAX_FILE_BYTES,
  MAX_ARCHIVE_ENTRIES, MAX_ARCHIVE_EXPANSION_RATIO, SNIFFED_TYPES, FRESH_AUTH_MS,
  REPORT_REASONS, MODERATION_ACTIONS, LIFECYCLE, RIGHTS_LANES, QUOTA };
