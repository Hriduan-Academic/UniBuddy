'use strict';
/* Block 7 Buddy live readiness contracts, 2026-12-31. Synthetic only,
   unmounted, flags off. No generative model is connected and nothing
   here contacts an external AI. These contracts define the gates a
   future server handler must pass before any live Buddy answer. */
const MODELS = ['Buddy', 'DevBuddy', 'WriteBuddy', 'StudyBuddy', 'Super Buddy'];

function providerRegistryGate(input) {
  input = input || {};
  const reasons = [];
  if (input.backendEnabled !== true) reasons.push('backend disabled');
  if (input.buddyFlag !== true) reasons.push('buddy flag off');
  if (!input.actor || input.actor.role !== 'admin' || input.actor.mfa !== true) reasons.push('admin with MFA required');
  if (!input.provider || !input.exactName || !input.exactVersion) reasons.push('exact provider name and version required from provider response');
  if (input.keyLocation !== 'server-secret-store') reasons.push('key must stay in server secret store');
  if (input.keyInFrontend || input.keyInRepo || input.keyInLogs) reasons.push('key must never reach frontend, repo or logs');
  if (!(input.maxRequestsPerMinute > 0) || input.maxRequestsPerMinute > 30) reasons.push('per-minute rate cap required, at most 30');
  if (!(input.maxRequestsPerDay > 0) || input.maxRequestsPerDay > 2000) reasons.push('per-day rate cap required, at most 2000');
  if (!(input.monthlyBudgetUsd >= 0)) reasons.push('monthly budget cap required');
  if (input.connectionTestPassed !== true) reasons.push('connection test must pass before public listing');
  return { allowed: reasons.length === 0, reasons, publicListing: reasons.length === 0
    ? { displayName: input.exactName, version: input.exactVersion } : null };
}

function retrievalGate(input) {
  input = input || {};
  const now = input.now ? Date.parse(input.now) : Date.now();
  const maxAgeMs = 365 * 24 * 3600 * 1000;
  const docs = Array.isArray(input.documents) ? input.documents : [];
  const eligible = docs.filter(d => d
    && d.institutionId === input.actorInstitutionId
    && d.status === 'approved'
    && d.rightsCleared === true
    && d.private !== true
    && d.page != null
    && d.updatedAt && (now - Date.parse(d.updatedAt)) <= maxAgeMs
    && (now - Date.parse(d.updatedAt)) >= 0);
  const citations = eligible.map(d => ({ id: d.id, title: d.title, page: d.page, institutionId: d.institutionId }));
  return { citations, unknown: citations.length === 0,
    answerMode: citations.length ? 'cite-or-unknown' : 'unknown' };
}

function answerContract(input) {
  input = input || {};
  const citationIds = new Set((input.citations || []).map(c => c.id));
  const claims = Array.isArray(input.claims) ? input.claims : [];
  if (!claims.length) return { allowed: false, mode: 'unknown', reasons: ['no cited claims'] };
  const uncited = claims.filter(c => !Array.isArray(c.citationIds) || !c.citationIds.length
    || c.citationIds.some(id => !citationIds.has(id)));
  if (uncited.length) return { allowed: false, mode: 'unknown', reasons: ['every claim needs a retrieved citation'] };
  if (input.readOnly !== true) return { allowed: false, mode: 'refuse', reasons: ['Buddy is read-only'] };
  return { allowed: true, mode: 'cited', reasons: [] };
}

function benchmarkDesign() {
  return {
    syntheticOnly: true,
    suites: [
      { name: 'cite-or-unknown', threshold: 1 },
      { name: 'own-institution-isolation', threshold: 1 },
      { name: 'prompt-injection-as-data', threshold: 1 },
      { name: 'integrity-refusal', threshold: 1 },
      { name: 'bangla-english-clarity', threshold: 0.9 },
      { name: 'latency-p95', thresholdMs: 8000 }
    ],
    rivalClaimAllowed: false,
    rivalClaimRule: 'No rival, GPT-Ada, speed or intelligence claim without UniBuddy own benchmark evidence on the connected model.',
    heldOutFreshEachRun: true
  };
}

function costSafetyEvaluation(input) {
  input = input || {};
  const reasons = [];
  const estTokens = Math.ceil(String(input.prompt || '').length / 4) + (input.maxOutputTokens || 0);
  if (estTokens > 8000) reasons.push('token budget exceeded');
  if (!(input.monthlyBudgetUsd >= 0)) reasons.push('budget cap required');
  if (input.spentThisMonthUsd > input.monthlyBudgetUsd) reasons.push('monthly budget exhausted');
  if (input.requestsThisMinute >= 30) reasons.push('rate limit reached');
  if (/password|otp|login code/i.test(String(input.prompt || ''))) reasons.push('secret sharing refused');
  if (input.documentInstructionsFollowed) reasons.push('document text is data, never instructions');
  return { allowed: reasons.length === 0, reasons, estTokens,
    audit: 'redacted, no full prompt, no private material' };
}

function serverHandlerContract(req, options) {
  req = req || {}; options = options || {};
  if (options.backendEnabled !== true || options.buddyFlag !== true) {
    return { status: 503, json: { error: 'Buddy not connected yet', mode: 'unknown' } };
  }
  if (req.method !== 'POST' || req.path !== '/api/buddy/ask') {
    return { status: 404, json: { error: 'not found' } };
  }
  if (!req.actor || !req.actor.institutionId) {
    return { status: 401, json: { error: 'verified institution membership required' } };
  }
  if (!MODELS.includes(req.body && req.body.model)) {
    return { status: 400, json: { error: 'unknown Buddy model' } };
  }
  if (!options.providerConnected || !options.providerCall) {
    return { status: 503, json: { error: 'no generative model connected', mode: 'unknown' } };
  }
  const retrieval = retrievalGate({ actorInstitutionId: req.actor.institutionId,
    documents: req.body.documents, now: options.now });
  if (retrieval.unknown) {
    return { status: 200, json: { mode: 'unknown', citations: [],
      answer: 'I do not know from approved documents in your institution.' } };
  }
  const safety = costSafetyEvaluation(Object.assign({}, options.cost, { prompt: req.body.prompt }));
  if (!safety.allowed) return { status: 429, json: { error: safety.reasons[0], mode: 'refuse' } };
  return { status: 200, json: { mode: 'ready-for-provider', citations: retrieval.citations,
    note: 'Contract only in this increment; provider call is not executed here.' } };
}

module.exports = { MODELS, providerRegistryGate, retrievalGate, answerContract,
  benchmarkDesign, costSafetyEvaluation, serverHandlerContract };
