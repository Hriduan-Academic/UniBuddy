'use strict';
/* UniBuddy server integration layer. NOT mounted in production.
   Default OFF: every handler returns 503 until an operator enables it after
   Phase 2 isolation proof. No secrets here; providers and stores are injected. */
const FEATURES = ['auth','membershipRequest','catalogue','files','unichat','universe','unidrive','unistudio','buddy','directory'];
function createIntegration({ enabled = false, features = {}, verifySession, fetchApprovedDocs, audit = () => {}, buddyHandler = null, now = () => Date.now() } = {}) {
  const buckets = new Map();
  const featureOn = name => enabled === true && features[name] === true;
  function rateLimit(userId, limit = 30, windowMs = 60000) {
    const t = now(); const key = String(userId || 'anon');
    const hits = (buckets.get(key) || []).filter(x => t - x < windowMs);
    if (hits.length >= limit) { buckets.set(key, hits); return false; }
    hits.push(t); buckets.set(key, hits);
    if (buckets.size > 10000) buckets.clear();
    return true;
  }
  const redact = value => String(value ?? '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/\b(?:\+?880|0)1[3-9]\d{8}\b/g, '[phone]')
    .replace(/\b\d{2}-\d{5}-\d\b/g, '[student-id]')
    .slice(0, 500);
  async function handle({ method = 'GET', path = '/', headers = {}, body = {} } = {}) {
    try {
      if (path === '/api/health' || path === '/api/status') {
        return { status: 200, body: { ok: true, backendConnected: enabled === true, features: Object.fromEntries(FEATURES.map(f => [f, featureOn(f)])), message: enabled ? 'Enabled features only.' : 'Backend is not connected yet. Nothing was sent.' } };
      }
      if (!enabled) return { status: 503, body: { error: 'not_connected', message: 'Backend is not connected yet. Nothing was sent.' } };
      if (method !== 'POST') return { status: 405, body: { error: 'method_not_allowed' } };
      const session = verifySession ? await verifySession(headers) : null;
      if (!session?.userId || !session?.universityId) return { status: 401, body: { error: 'session_required' } };
      if (!rateLimit(session.userId)) return { status: 429, body: { error: 'rate_limited' } };
      if (path === '/api/buddy/ask') {
        if (!featureOn('buddy') || !buddyHandler) return { status: 503, body: { error: 'not_connected', message: 'Buddy live answers are not connected yet. Nothing was sent.' } };
        const question = String(body.question || '').slice(0, 2000);
        if (!question.trim()) return { status: 400, body: { error: 'question_required' } };
        const docs = fetchApprovedDocs ? await fetchApprovedDocs(session.universityId) : [];
        const eligible = (docs || []).filter(d => d.universityId === session.universityId && d.status === 'approved' && d.rightsCleared === true && d.private !== true);
        audit({ type: 'buddy_ask', userId: session.userId, universityId: session.universityId, question: redact(question) });
        const result = await buddyHandler({ session, question, docs: eligible });
        return { status: 200, body: { answer: result?.answer || 'I do not know from approved sources yet.', citations: result?.citations || [] } };
      }
      if (path === '/api/account/export') {
        if (!featureOn('auth')) return { status: 503, body: { error: 'not_connected' } };
        audit({ type: 'account_export', userId: session.userId, universityId: session.universityId });
        return { status: 200, body: { exportedAt: new Date(now()).toISOString(), userId: session.userId, universityId: session.universityId } };
      }
      if (path === '/api/account/delete') {
        return { status: 503, body: { error: 'not_connected', message: 'Account deletion needs a trusted server workflow with identity check, retention review and audit. Nothing was deleted.' } };
      }
      return { status: 404, body: { error: 'not_found' } };
    } catch {
      return { status: 500, body: { error: 'server_error', message: 'Request failed safely. Nothing was sent.' } };
    }
  }
  return { handle, featureOn, redact, FEATURES };
}
module.exports = { createIntegration, FEATURES };
