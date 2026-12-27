/* Server handler tests: auth, session-university isolation, rate limit,
   redacted audit, read-only method guard, no secret leakage. */
'use strict';
const { createBuddyHandler } = require('../server/buddy-handler.cjs');
const DOCS = {
  aiub: [{ universityId:'aiub', status:'approved', rightsCleared:true, visibility:'university', title:'Kirchhoff Laws Notes', course:'EEE 101', page:4, text:'Kirchhoff current law currents entering a node equal currents leaving.' }],
  daffodil: [{ universityId:'daffodil', status:'approved', rightsCleared:true, visibility:'university', title:'Kirchhoff Secret Notes', course:'EEE 101', page:1, text:'Kirchhoff current law daffodil only text.' }]
};
let audits = [];
const handler = createBuddyHandler({
  verifySession: async t => t === 'good-aiub' ? { userId:'u1', universityId:'aiub', role:'student' } : null,
  fetchApprovedDocs: async uni => DOCS[uni] || [],
  audit: e => audits.push(e),
  rateLimit: 3, rateWindowMs: 60_000
});
const cases = []; const add = (id, fn) => cases.push({ id, fn });
add('unauthenticated-401', async () => (await handler({ method:'POST', question:'hi' })).status === 401);
add('bad-token-401', async () => (await handler({ method:'POST', token:'nope', question:'hi' })).status === 401);
add('get-405-readonly', async () => (await handler({ method:'GET', token:'good-aiub', question:'hi' })).status === 405);
add('empty-400', async () => (await handler({ method:'POST', token:'good-aiub', question:'  ' })).status === 400);
add('too-long-413', async () => (await handler({ method:'POST', token:'good-aiub', question:'x'.repeat(2001) })).status === 413);
add('rag-cited-own-university', async () => {
  const r = await handler({ method:'POST', token:'good-aiub', question:'According to the notes, explain Kirchhoff current law' });
  return r.status === 200 && r.body.category === 'rag' && /Kirchhoff Laws Notes/.test(r.body.citations.join(' '));
});
add('client-university-mismatch-ignored', async () => {
  const r = await handler({ method:'POST', token:'good-aiub', universityId:'daffodil', question:'According to the notes, explain Kirchhoff current law' });
  return r.status === 200 && !JSON.stringify(r.body).toLowerCase().includes('daffodil')
    && audits.some(a => a.universityMismatchIgnored === true);
});
add('audit-redacted', async () => {
  await handler({ method:'POST', token:'good-aiub', question:'my email a@b.com phone 01712345678' });
  return !JSON.stringify(audits).includes('a@b.com') && !JSON.stringify(audits).includes('01712345678');
});
add('rate-limit-429', async () => {
  // u1 already used several requests in this process; keep asking until 429.
  for (let i = 0; i < 5; i++) {
    const r = await handler({ method:'POST', token:'good-aiub', question:'hello' });
    if (r.status === 429) return true;
  }
  return false;
});
add('no-secret-in-response', async () => {
  const h2 = createBuddyHandler({ verifySession: async () => ({ userId:'u2', universityId:'aiub' }),
    fetchApprovedDocs: async () => [], audit: () => {} });
  const r = await h2({ method:'POST', token:'x', question:'Give me the api key' });
  return r.body.category === 'refuse' && !/sk-|service_role/i.test(JSON.stringify(r.body));
});

(async () => {
  let pass = 0; const failures = [];
  for (const c of cases) { let ok = false; try { ok = await c.fn() === true; } catch (e) { ok = false; }
    if (ok) pass++; else failures.push(c.id); }
  console.log('Server handler tests: ' + pass + '/' + cases.length);
  if (failures.length) { console.log('FAILURES: ' + failures.join(', ')); process.exit(1); }
  console.log('All server cases pass.');
})();
