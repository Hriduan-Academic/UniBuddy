'use strict';
/* Phase 2 synthetic isolation harness — preparation only.
   Default mode is a dry run: it validates the 35 case cards and reports
   every case NOT TESTED. Execute mode refuses to run unless every founder
   gate is present in the environment and an operator-supplied local adapter
   is provided. This file ships no network code and no credentials, and it
   can never target the named production project (denied by hash). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PRODUCTION_REF_SHA256 =
  '4a5b73af37e052567cbcf371ef854862032f4ce24e736d3c8f3b51a6e799ce0c';

function parseCases(markdown) {
  const blocks = markdown.split(/^## /m).slice(1);
  return blocks.map((block) => {
    const title = block.split('\n')[0].trim();
    const id = title.split(/\s+/)[0];
    const field = (name) => {
      const m = block.match(new RegExp('- ' + name + ': ([^\\n]+)'));
      return m ? m[1].trim() : '';
    };
    return {
      id,
      title,
      scenario: field('Scenario'),
      actor: field('Actor'),
      target: field('Target'),
      expected: field('Expected'),
      directions: ['A->B', 'B->A'],
      positiveControl:
        'Owner-side control proves the target fixture exists and is readable by its own tenant before the cross-tenant attempt.',
      writeCheck:
        'Privileged observer verifies affected rows or objects are unchanged after any denied write.',
      cleanup:
        'Synthetic fixtures removed by teardown owner; cleanup result recorded, never assumed.',
      evidence: [
        'observed status and count', 'positive control result',
        'unchanged-row or object verification', 'redacted evidence hash',
        'UTC time', 'tester', 'independent reviewer'
      ],
      status: 'NOT TESTED'
    };
  });
}

function loadCases(root) {
  const file = path.join(root, 'docs', 'SYNTHETIC_CASE_CARDS.md');
  return parseCases(fs.readFileSync(file, 'utf8'));
}

function validateCases(cases) {
  const problems = [];
  if (cases.length !== 35) problems.push('expected 35 cases, found ' + cases.length);
  const ids = new Set();
  for (const c of cases) {
    if (ids.has(c.id)) problems.push('duplicate case id ' + c.id);
    ids.add(c.id);
    for (const key of ['scenario', 'actor', 'target', 'expected']) {
      if (!c[key]) problems.push(c.id + ' missing ' + key);
    }
    if (c.directions.length !== 2) problems.push(c.id + ' must run both directions');
    if (!c.positiveControl || !c.writeCheck || !c.cleanup) {
      problems.push(c.id + ' missing control, write check or cleanup');
    }
  }
  return problems;
}

function redact(text) {
  return String(text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/\b\d{2}-\d{5}-\d\b/g, '[student-id]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [token]')
    .replace(/(password|secret|service_role|api[_-]?key)\s*[:=]\s*\S+/gi, '$1=[redacted]');
}

/* Founder gates for execute mode. Every blocker is named exactly so the
   operator workflow can close them one by one. No value is ever printed. */
function executionBlockers(env) {
  const blockers = [];
  const ref = env.UNIBUDDY_QA_PROJECT_REF || '';
  if (!ref) blockers.push('disposable QA project ref not supplied');
  else if (crypto.createHash('sha256').update(ref).digest('hex') === PRODUCTION_REF_SHA256) {
    blockers.push('named production project is denied; a separate disposable QA project is required');
  }
  if (env.UNIBUDDY_QA_DISPOSABLE_CONFIRMED !== 'yes') {
    blockers.push('disposable project not confirmed by operator');
  }
  const domainA = env.UNIBUDDY_QA_DOMAIN_A || '';
  const domainB = env.UNIBUDDY_QA_DOMAIN_B || '';
  if (!domainA || !domainB) blockers.push('two controlled verified test domains not supplied');
  else if (domainA.toLowerCase() === domainB.toLowerCase()) {
    blockers.push('test domains must be two distinct domains');
  }
  if (env.UNIBUDDY_QA_PRIVILEGED_FIXTURE_PATH !== 'yes') {
    blockers.push('privileged fixture path not confirmed');
  }
  if (env.UNIBUDDY_QA_TEST_MAIL_CAPTURE !== 'yes') {
    blockers.push('test-mail capture not confirmed');
  }
  if (!env.UNIBUDDY_QA_TEARDOWN_OWNER) blockers.push('teardown owner not named');
  if (env.UNIBUDDY_QA_SYNTHETIC_ONLY !== 'yes') {
    blockers.push('synthetic-only confirmation missing');
  }
  if (!env.UNIBUDDY_QA_ADAPTER) {
    blockers.push('operator adapter not supplied; harness ships no network code');
  }
  return blockers;
}

async function run({ root, env = process.env, execute = false } = {}) {
  const cases = loadCases(root);
  const problems = validateCases(cases);
  if (problems.length) throw new Error('case manifest invalid: ' + problems.join('; '));
  const blockers = executionBlockers(env);
  if (!execute) {
    return {
      mode: 'dry-run', verdict: 'NO-GO', backendConnected: false,
      total: cases.length, notTested: cases.length, blockers,
      cases: cases.map((c) => ({ id: c.id, status: 'NOT TESTED', directions: c.directions }))
    };
  }
  if (blockers.length) {
    return {
      mode: 'execute-refused', verdict: 'NO-GO', backendConnected: false,
      total: cases.length, notTested: cases.length, blockers,
      cases: cases.map((c) => ({ id: c.id, status: 'NOT TESTED', directions: c.directions }))
    };
  }
  const adapter = require(path.resolve(env.UNIBUDDY_QA_ADAPTER));
  if (typeof adapter.runCase !== 'function') {
    throw new Error('adapter must export runCase(caseDef, direction)');
  }
  const results = [];
  for (const c of cases) {
    for (const direction of c.directions) {
      const observed = await adapter.runCase(c, direction);
      results.push({
        id: c.id, direction,
        status: observed && observed.pass === true && observed.positiveControl === true
          ? 'PASS' : 'FAIL',
        evidence: redact(JSON.stringify(observed && observed.evidence || {})),
        evidenceHash: crypto.createHash('sha256')
          .update(JSON.stringify(observed || {})).digest('hex')
      });
    }
  }
  const failed = results.filter((r) => r.status !== 'PASS').length;
  return {
    mode: 'execute', verdict: failed ? 'NO-GO' : 'CASES PASSED, INDEPENDENT RETEST STILL REQUIRED',
    backendConnected: false, total: cases.length,
    notTested: 0, blockers: [], results
  };
}

if (require.main === module) {
  const root = path.join(__dirname, '..', '..');
  run({ root, execute: process.argv.includes('--execute') })
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));
      if (report.mode === 'execute-refused') process.exitCode = 2;
    })
    .catch((err) => { console.error(redact(err.message)); process.exitCode = 1; });
}

module.exports = { parseCases, loadCases, validateCases, redact, executionBlockers, run };
