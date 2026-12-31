'use strict';
/* UniBuddy accounts contracts. Pure synthetic logic, NOT mounted, no network,
   no credentials, no real data. Backend flags stay off until Phase 2 proof.
   These functions define the exact decisions a future server must make; the
   database row level security remains the authority once connected. */

// Session restore: absent or expired session is signed out, never a
// fabricated profile. University comes from the verified session only.
function restoreSession(session, nowMs = Date.now()) {
  if (!session || !session.userId || !session.universityId) return { signedIn: false, userId: null, universityId: null };
  if (typeof session.expiresAt === 'number' && session.expiresAt <= nowMs) return { signedIn: false, userId: null, universityId: null, reason: 'expired' };
  return { signedIn: true, userId: session.userId, universityId: session.universityId };
}

// True-active membership: every break in the chain denies. Client-supplied
// role or university is ignored; only the server record counts.
function membershipAllows(record) {
  if (!record) return false;
  return record.status === 'active'
    && record.emailConfirmed === true
    && record.domainRevoked !== true
    && record.universitySuspended !== true
    && record.userSuspended !== true;
}

// Own profile only, both directions: reading or writing another user's
// profile is denied even inside the same university.
function profileAccess(session, profile) {
  if (!session?.signedIn || !profile) return { allowed: false, reason: 'signed_out' };
  if (profile.userId !== session.userId) return { allowed: false, reason: 'not_own_profile' };
  if (profile.universityId !== session.universityId) return { allowed: false, reason: 'other_university' };
  return { allowed: true };
}

const redactExport = value => String(value ?? '')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
  .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
  .replace(/\b(?:\+?880|0)1[3-9]\d{8}\b/g, '[phone]')
  .replace(/\b\d{2}-\d{5}-\d\b/g, '[student-id]');

// Export: own data only, redacted, audit entry required before release.
const EXPORT_CATEGORIES = ['profile','membership','files_metadata','posts','messages_metadata','requests','settings'];
function buildExport(session, rows, audit) {
  if (!session?.signedIn) return { status: 401, error: 'session_required' };
  if (typeof audit !== 'function') return { status: 500, error: 'audit_required' };
  const own = (rows || []).filter(r => r.userId === session.userId && r.universityId === session.universityId);
  const categories = {}; for (const c of EXPORT_CATEGORIES) categories[c] = [];
  for (const r of own) { const c = EXPORT_CATEGORIES.includes(r.category) ? r.category : 'profile';
    categories[c].push({ kind: r.kind, note: redactExport(r.note) }); }
  audit({ type: 'account_export', userId: session.userId, universityId: session.universityId, rows: own.length, categories: EXPORT_CATEGORIES });
  return { status: 200, userId: session.userId, universityId: session.universityId, categories,
    rows: own.map(r => ({ kind: r.kind, note: redactExport(r.note) })) };
}

// Deletion stays held until retention and legal policy are resolved.
// Design only: request, identity confirm, grace period, purge, audit.
// No silent delete, ever.
const DELETION_STATES = ['requested','identity_confirmed','grace_period','legal_hold','purging','purged','cancelled'];
function deletionTransition(state, action, ctx={}){
 const map={requested:{confirm_identity:'identity_confirmed',cancel:'cancelled'},
  identity_confirmed:{start_grace:'grace_period',cancel:'cancelled'},
  grace_period:{expire:'purging',cancel:'cancelled',legal_hold:'legal_hold'},
  legal_hold:{release_hold:'grace_period'},purging:{complete:'purged'},purged:{},cancelled:{}};
 const to=(map[state]||{})[action];
 if(!to) return {allowed:false,reason:'invalid_transition',state};
 if(action==='expire'&&ctx.graceDaysElapsed<7) return {allowed:false,reason:'grace_period_active'};
 if(action==='complete'&&ctx.objectsAbsentVerified!==true) return {allowed:false,reason:'absence_not_verified'};
 return {allowed:true,state:to,held:503};
}
function deletionRequest(session) {
  if (!session?.signedIn) return { status: 401, error: 'session_required' };
  return { status: 503, error: 'not_connected',
    message: 'Account deletion needs a trusted server workflow with identity check, retention review and audit. Nothing was deleted.',
    workflow: ['request', 'identity_confirm', 'grace_period', 'purge', 'audit'],
    states: DELETION_STATES, graceDays: 7, legalHoldBlocksPurge: true,
    sharedContentRule: 'course_files_others_rely_on_anonymised_not_silently_deleted',
    inventory: ['profile','membership','files','posts','messages','requests','settings'],
    completionEvidence: ['purge_counts','object_absence_verified','audit_entry'] };
}

// Admin: MFA required, least privilege, no admin action from a client role.
function adminAllows(session, action) {
  if (!session?.signedIn) return { allowed: false, reason: 'signed_out' };
  if (session.mfaVerified !== true) return { allowed: false, reason: 'mfa_required' };
  const scopes = Array.isArray(session.adminScopes) ? session.adminScopes : [];
  if (!scopes.includes(action)) return { allowed: false, reason: 'least_privilege' };
  return { allowed: true };
}


// Edu-mail-only login (founder 2026-12-29 15:25 and 15:49): UniBuddy own
// accounts, never a university server, database or login connection.
// Eligible means the address domain is a recorded academic domain for the
// claimed university ending in exactly .edu, .edu.bd or .ac.bd, or a
// subdomain of that recorded domain. Personal email, lookalike domains and
// unrecorded academic-looking domains are denied. Other academic suffixes
// (for example .ac.uk or .edu.au) are not eligible until the founder adds
// them, even if recorded.
const EDU_DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(edu|edu\.bd|ac\.bd)$/;
function eduMailEligibility(email, recordedDomains) {
  const value = String(email ?? '').trim().toLowerCase();
  const parts = value.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { eligible: false, reason: 'invalid_email' };
  const domain = parts[1];
  if (!EDU_DOMAIN.test(domain)) return { eligible: false, reason: 'not_edu_mail' };
  const recorded = (recordedDomains || []).map(d => String(d).trim().toLowerCase()).filter(d => EDU_DOMAIN.test(d));
  const match = recorded.find(d => domain === d || domain.endsWith('.' + d));
  if (!match) return { eligible: false, reason: 'domain_not_recorded_for_university' };
  return { eligible: true, domain, recordedDomain: match };
}

module.exports = { restoreSession, membershipAllows, profileAccess, buildExport, deletionRequest, adminAllows, redactExport, eduMailEligibility, EXPORT_CATEGORIES, DELETION_STATES, deletionTransition };
