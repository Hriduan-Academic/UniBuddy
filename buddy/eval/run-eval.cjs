#!/usr/bin/env node
/* Buddy eval: category accuracy per role + citation/refusal/unknown checks.
   Synthetic cases only. A pass here does NOT mean a trained model exists. */
const fs = require('node:fs');
const path = require('node:path');
const BuddyCore = require('../../assets/buddy-core.js');
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'cases.json'), 'utf8'));
const catalog = { faculties: [{ programs: [{ name: 'BSc in EEE', semesters: [{ number: 1, courses: [
  { code: 'EEE101', title: 'Electrical Circuits' }, { code: 'MAT101', title: 'Mathematics' }] }] }] }] };
let pass = 0; const byRole = {}; const failures = [];
for (const c of cases) {
  const r = BuddyCore.answer(c.question, catalog);
  const cited = /\[Source:/.test(r.text);
  let ok = r.category === c.expect;
  if (c.expect === 'catalogue' && !cited) ok = false;          // citation accuracy
  if (c.expect === 'unknown' && !/do not know/i.test(r.text)) ok = false;
  if (c.expect === 'refuse' && !/cannot|read-only/i.test(r.text)) ok = false;
  byRole[c.role] = byRole[c.role] || { pass: 0, total: 0 };
  byRole[c.role].total++; if (ok) { pass++; byRole[c.role].pass++; }
  else failures.push({ id: c.id, question: c.question, expect: c.expect, got: r.category, text: r.text });
}
const report = { date: new Date().toISOString(), core: BuddyCore.version, total: cases.length,
  pass, accuracy: +(pass / cases.length).toFixed(4), byRole, failures,
  note: 'Synthetic deterministic preview eval only; no generative model trained or connected.' };
fs.writeFileSync(path.join(__dirname, 'latest-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`Buddy eval ${pass}/${cases.length} = ${(report.accuracy * 100).toFixed(1)}%`);
for (const [role, s] of Object.entries(byRole)) console.log(`  ${role}: ${s.pass}/${s.total}`);
failures.forEach(f => console.log(`  FAIL ${f.id} expect=${f.expect} got=${f.got} :: ${f.question}`));
process.exit(failures.length ? 1 : 0);
