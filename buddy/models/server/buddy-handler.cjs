/* UniBuddy Buddy server handler — the authority layer. The browser copy
   (buddy-models.js) is never trusted: this handler re-enforces auth,
   university isolation, rate limits, audit redaction and read-only access
   before any answer is produced. No secrets live here or in the frontend;
   a future free-provider key must be read server-side from the host's
   secret store and never returned in a response.
   Dependencies are injected so this is testable without a live backend:
     verifySession(token) -> { userId, universityId, role } | null
     fetchApprovedDocs(universityId) -> docs[]   // MUST filter server-side
     audit(event) -> void                        // receives redacted text only
   The client's claimed universityId/model are hints only: university always
   comes from the verified session. */
'use strict';
const B = require('../buddy-models.js');

const MAX_QUESTION_CHARS = 2000;

function createBuddyHandler(deps) {
  const limiters = new Map(); // userId -> allow(now)
  const limit = deps.rateLimit || 30;
  const windowMs = deps.rateWindowMs || 60_000;

  return async function handle(req) {
    const started = Date.now();
    const done = (status, body, auditExtra) => {
      if (deps.audit) deps.audit(Object.assign({
        at: new Date(started).toISOString(), status,
        model: body.model || null, category: body.category || null,
        question: B.redact(String((req && req.question) || '').slice(0, 300))
      }, auditExtra || {}));
      return { status, body };
    };

    if (!req || req.method !== 'POST') return done(405, { error: 'method-not-allowed' });
    const session = req.token ? await deps.verifySession(req.token) : null;
    if (!session || !session.userId || !session.universityId) {
      return done(401, { error: 'unauthenticated' });
    }
    const question = String(req.question || '').trim();
    if (!question) return done(400, { error: 'empty-question' });
    if (question.length > MAX_QUESTION_CHARS) return done(413, { error: 'question-too-long' });

    if (!limiters.has(session.userId)) limiters.set(session.userId, B.createRateLimiter(limit, windowMs));
    if (!limiters.get(session.userId)()) return done(429, { error: 'rate-limited' });

    // Isolation: session university wins; a mismatched client claim is
    // ignored (and audited), never honoured.
    const mismatch = req.universityId && req.universityId !== session.universityId;
    const docs = await deps.fetchApprovedDocs(session.universityId);
    const model = B.MODELS[req.model] ? req.model : undefined;

    const result = B.answer(question, {
      model, docs, universityId: session.universityId, course: req.course || undefined
    });
    return done(200, {
      model: result.model, modelName: result.modelName, routedBy: result.routedBy,
      category: result.category, text: result.text, citations: result.citations,
      version: B.version
    }, { userId: session.userId, universityId: session.universityId, universityMismatchIgnored: !!mismatch });
  };
}

module.exports = { createBuddyHandler, MAX_QUESTION_CHARS };
