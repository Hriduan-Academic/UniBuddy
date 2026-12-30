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

/* Increment 3 (uni137): export, deletion, password, edu-domain, CORS,
   health, token handling. Same synthetic, unmounted, flags-off status. */

const EXPORT_SECTIONS = ['profile','memberships','uploads_metadata',
  'posts','messages_metadata','requests','audit_visible_events'];
const DELETION_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PASSWORD_MIN_LENGTH = 12;
const EDU_DOMAIN_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(edu|edu\.bd|ac\.bd)$/;
const CANONICAL_ORIGINS = ['https://unibuddy-bd.vercel.app',
  'https://unibuddy-bd.pages.dev'];
const ACCESS_TOKEN_MAX_MS = 15 * 60 * 1000;

// Export: own data only, every section named, secrets and other users
// never included, retention note always attached. Admin export of another
// user is denied here; lawful process is a separate founder decision.
function exportBundle(session, requestedUserId, sections) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (requestedUserId !== session.userId) return { allowed: false, reason: 'own_export_only' };
  const wanted = Array.isArray(sections) && sections.length ? sections : EXPORT_SECTIONS;
  const unknown = wanted.filter(x => !EXPORT_SECTIONS.includes(x));
  if (unknown.length) return { allowed: false, reason: 'unknown_export_section' };
  return { allowed: true, sections: [...wanted],
    exclude: ['password_hash','refresh_tokens','service_keys','other_users_private_data'],
    retentionNote: 'Audit stubs and legal retention records may remain after deletion.',
    audit: { type: 'export_requested', userId: session.userId,
      universityId: session.universityId } };
}

// Deletion: reauthentication, 7-day request expiry, cancellation window,
// trusted-server execution only, Storage API byte erasure, salted-hash
// retention log, session revocation, audit anonymisation.
function deletionWorkflow(session, request, nowMs = Date.now()) {
  const req = request || {};
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (req.userId !== session.userId) return { allowed: false, reason: 'own_deletion_only' };
  if (req.action === 'cancel') {
    if (req.status !== 'pending') return { allowed: false, reason: 'nothing_to_cancel' };
    return { allowed: true, nextStatus: 'cancelled',
      audit: { type: 'deletion_cancelled', userId: session.userId } };
  }
  if (req.action !== 'request' && req.action !== 'execute') {
    return { allowed: false, reason: 'unknown_deletion_action' };
  }
  if (!(Number(session.freshAuthAt) > 0) || nowMs - Number(session.freshAuthAt) > FRESH_AUTH_MS) {
    return { allowed: false, reason: 'reauthentication_required' };
  }
  if (req.action === 'request') {
    return { allowed: true, nextStatus: 'pending',
      expiresAt: nowMs + DELETION_REQUEST_TTL_MS, cancellable: true,
      audit: { type: 'deletion_requested', userId: session.userId } };
  }
  if (req.status !== 'pending') return { allowed: false, reason: 'no_pending_request' };
  if (nowMs > Number(req.expiresAt)) return { allowed: false, reason: 'deletion_request_expired' };
  if (req.executorIdentity !== 'trusted_server') {
    return { allowed: false, reason: 'trusted_server_only' };
  }
  return { allowed: true, nextStatus: 'deleted',
    steps: ['revoke_sessions','erase_storage_bytes','anonymise_audit',
      'write_salted_retention_log','confirm_completion'],
    audit: { type: 'deletion_executed', userId: session.userId } };
}

// Password: minimum 12 enforced server-side at signup and reset. The
// password itself is never returned, logged or stored by this contract.
function passwordPolicy(password, context) {
  const value = String(password ?? '');
  const ctx = context || {};
  if (value.length < PASSWORD_MIN_LENGTH) return { allowed: false, reason: 'password_too_short' };
  if (ctx.email && value.toLowerCase() === String(ctx.email).trim().toLowerCase()) {
    return { allowed: false, reason: 'password_equals_email' };
  }
  if (ctx.currentPassword && value === String(ctx.currentPassword)) {
    return { allowed: false, reason: 'password_unchanged' };
  }
  return { allowed: true };
}

// Edu-domain server check: exact recorded domain or its subdomain only,
// recorded domain must end .edu, .edu.bd or .ac.bd. Lookalike, hyphen
// variant, personal mail and unrecorded suffix denied. Mailbox proof only,
// role approval stays separate. Responses stay non-enumerating upstream.
function eduDomainServerCheck(email, recordedDomains) {
  const value = String(email ?? '').trim().toLowerCase();
  const parts = value.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { eligible: false, reason: 'invalid_email' };
  }
  const domain = parts[1];
  if (!EDU_DOMAIN_RE.test(domain)) return { eligible: false, reason: 'not_edu_mail' };
  const recorded = (recordedDomains || [])
    .map(d => String(d).trim().toLowerCase()).filter(d => EDU_DOMAIN_RE.test(d));
  const match = recorded.find(d => domain === d || domain.endsWith('.' + d));
  if (!match) return { eligible: false, reason: 'domain_not_recorded_for_university' };
  return { eligible: true, domain, recordedDomain: match,
    proves: 'mailbox_only', roleApprovalRequired: true };
}

// CORS: canonical origins only, exact match, no wildcard, credentials
// never paired with a reflected unknown origin.
function corsDecision(origin) {
  const value = String(origin ?? '').trim();
  if (!value) return { allowed: false, reason: 'origin_required' };
  if (value === '*') return { allowed: false, reason: 'wildcard_origin_denied' };
  if (!CANONICAL_ORIGINS.includes(value)) {
    return { allowed: false, reason: 'origin_not_canonical' };
  }
  return { allowed: true, allowOrigin: value, allowCredentials: true,
    vary: 'Origin' };
}

// Health: honest probe result only. Configured is never reported as ok
// without a real dependency probe; disabled backend reports disabled.
function healthDecision(state) {
  const s = state || {};
  if (s.backendEnabled !== true) return { status: 'disabled', ok: false };
  if (s.probePerformed !== true) return { status: 'unprobed', ok: false };
  if (s.databaseOk !== true || s.storageOk !== true) {
    return { status: 'degraded', ok: false };
  }
  return { status: 'ok', ok: true };
}

// Token handling: refresh token out of JavaScript reach where the
// platform allows, short access lifetime, rotation on every use, reuse
// of a rotated token revokes the whole session family.
function tokenHandling(session, presented) {
  const p = presented || {};
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (p.refreshTokenStorage === 'localStorage' || p.refreshTokenStorage === 'sessionStorage') {
    return { allowed: false, reason: 'refresh_token_js_reachable' };
  }
  if (Number(p.accessTokenLifetimeMs) > ACCESS_TOKEN_MAX_MS) {
    return { allowed: false, reason: 'access_token_too_long' };
  }
  if (p.reusedRotatedToken === true) {
    return { allowed: false, reason: 'refresh_token_reuse',
      revokeSessionFamily: true,
      audit: { type: 'token_reuse_revoked', userId: session.userId } };
  }
  if (p.rotate !== true) return { allowed: false, reason: 'rotation_required' };
  return { allowed: true, rotate: true, accessTokenMaxMs: ACCESS_TOKEN_MAX_MS };
}


module.exports = { forceTrustFields, quarantineGate, adminAllowlist,
  reportIntake, moderationAction, appealReview, lifecycleTransition,
  rightsLane, quotaCheck, withdrawResource,
  exportBundle, deletionWorkflow, passwordPolicy, eduDomainServerCheck,
  corsDecision, healthDecision, tokenHandling,
  TRUST_FIELDS, ADMIN_ACTIONS, ADMIN_ROLES, MAX_FILE_BYTES,
  MAX_ARCHIVE_ENTRIES, MAX_ARCHIVE_EXPANSION_RATIO, SNIFFED_TYPES, FRESH_AUTH_MS,
  REPORT_REASONS, MODERATION_ACTIONS, LIFECYCLE, RIGHTS_LANES, QUOTA,
  EXPORT_SECTIONS, DELETION_REQUEST_TTL_MS, PASSWORD_MIN_LENGTH,
  CANONICAL_ORIGINS, ACCESS_TOKEN_MAX_MS };
