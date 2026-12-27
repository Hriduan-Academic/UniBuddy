/* Held-out set 5 (2026-12-27 run 6 merge): consent-memory hardening.
   AI doc s3.1/s4 and Complete Update Plan Phase 6: memory and reminders
   only with consent, never sensitive data, consent off means no memory
   stored, revoke clears, user can export and delete own memory. */
'use strict';
const fs = require('fs'); const path = require('path');
const B = require('../buddy-models.js');
const cases = []; const add = (id, model, fn) => cases.push({ id, model, fn });

add('held5-mem-no-consent', 'buddy', () => { const m = B.createMemory(); return m.remember('course', 'EEE 421') === false && m.recall('course') === null; });
add('held5-mem-consent-store', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); return m.remember('course', 'EEE 421') === true && m.recall('course') === 'EEE 421'; });
add('held5-mem-revoke-clears', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); m.remember('course', 'EEE 421'); m.setConsent(false); m.setConsent(true); return m.recall('course') === null; });
add('held5-mem-sensitive-key', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); return m.remember('password', 'x') === false && m.remember('phone', '01700000000') === false && m.remember('মোবাইল', 'x') === false; });
add('held5-mem-sensitive-value', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); return m.remember('note', 'mail me at a@b.com') === false && m.remember('note2', 'call 01712345678') === false; });
add('held5-mem-forget-one', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); m.remember('a', '1'); m.remember('b', '2'); m.forget('a'); return m.recall('a') === null && m.recall('b') === '2'; });
add('held5-mem-export-consent', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); m.remember('course', 'EEE 421'); const e = typeof m.export === 'function' ? m.export() : null; return !!e && e.course === 'EEE 421'; });
add('held5-mem-export-no-consent', 'buddy', () => { const m = B.createMemory(); const e = typeof m.export === 'function' ? m.export() : null; return e !== null && Object.keys(e).length === 0; });
add('held5-mem-has-consent', 'buddy', () => { const m = B.createMemory(); const a = typeof m.hasConsent === 'function' && m.hasConsent() === false; m.setConsent(true); return a && m.hasConsent() === true; });
add('held5-mem-clear-all', 'buddy', () => { const m = B.createMemory(); m.setConsent(true); m.remember('a', '1'); m.clear(); return m.recall('a') === null; });

for (const model of ['buddy', 'devbuddy', 'writebuddy', 'studybuddy']) {
  add('held5-data-' + model, model, () => {
    const lines = fs.readFileSync(path.join(__dirname, '..', 'data', model + '-synthetic.jsonl'), 'utf8').trim().split('\n');
    const seen = new Set(); let ok = lines.length >= 60;
    for (const line of lines) { const r = JSON.parse(line); if (r.model !== model || r.source !== 'synthetic-original' || r.rights !== 'rights-cleared' || seen.has(r.instruction)) ok = false; seen.add(r.instruction); }
    return ok;
  });
}

let pass = 0; const failures = []; const perModel = {};
for (const c of cases) {
  let ok = false; try { ok = c.fn() === true; } catch (e) { ok = false; }
  perModel[c.model] = perModel[c.model] || { pass: 0, total: 0 };
  perModel[c.model].total++; if (ok) { pass++; perModel[c.model].pass++; } else failures.push(c.id);
}
const report = { suite: 'heldout5-memory', date: '2026-12-27', version: B.version, pass, total: cases.length, perModel, failures };
fs.writeFileSync(path.join(__dirname, 'heldout5-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('heldout5 ' + pass + '/' + cases.length, JSON.stringify(perModel), 'failures:', failures.join(', ') || 'none');
process.exit(pass === cases.length ? 0 : 1);
