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
function buildExport(session, rows, audit) {
  if (!session?.signedIn) return { status: 401, error: 'session_required' };
  const own = (rows || []).filter(r => r.userId === session.userId && r.universityId === session.universityId);
  if (typeof audit === 'function') audit({ type: 'account_export', userId: session.userId, universityId: session.universityId, rows: own.length });
  return { status: 200, userId: session.userId, universityId: session.universityId,
    rows: own.map(r => ({ kind: r.kind, note: redactExport(r.note) })) };
}

// Deletion stays held until retention and legal policy are resolved.
// Design only: request, identity confirm, grace period, purge, audit.
// No silent delete, ever.
function deletionRequest(session) {
  if (!session?.signedIn) return { status: 401, error: 'session_required' };
  return { status: 503, error: 'not_connected',
    message: 'Account deletion needs a trusted server workflow with identity check, retention review and audit. Nothing was deleted.',
    workflow: ['request', 'identity_confirm', 'grace_period', 'purge', 'audit'] };
}

// Admin: MFA required, least privilege, no admin action from a client role.
function adminAllows(session, action) {
  if (!session?.signedIn) return { allowed: false, reason: 'signed_out' };
  if (session.mfaVerified !== true) return { allowed: false, reason: 'mfa_required' };
  const scopes = Array.isArray(session.adminScopes) ? session.adminScopes : [];
  if (!scopes.includes(action)) return { allowed: false, reason: 'least_privilege' };
  return { allowed: true };
}

module.exports = { restoreSession, membershipAllows, profileAccess, buildExport, deletionRequest, adminAllows, redactExport };
