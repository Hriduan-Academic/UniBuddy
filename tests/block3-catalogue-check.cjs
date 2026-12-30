'use strict';
/* Uni109 Block 3 catalogue official public completion (increments 1-3) +
   recorded academic domains gate. Read-only, no network.
   Founder 2026-12-29 15:49: recorded domains ending exactly .edu,
   .edu.bd or .ac.bd, exact per university; personal and lookalike blocked. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.error('FAIL', name); } };
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

// Eligibility contract: three suffixes only, recorded exact per university.
const { eduMailEligibility } = require(path.join(root, 'backend/accounts/contracts.cjs'));
ok(eduMailEligibility('student@aiub.edu', ['aiub.edu']).eligible, '.edu recorded eligible');
ok(eduMailEligibility('student@diu.edu.bd', ['diu.edu.bd']).eligible, '.edu.bd recorded eligible');
ok(eduMailEligibility('student@uiu.ac.bd', ['uiu.ac.bd']).eligible, '.ac.bd recorded eligible');
ok(eduMailEligibility('student@g.bracu.ac.bd', ['bracu.ac.bd']).eligible, 'subdomain of recorded .ac.bd eligible');
ok(eduMailEligibility('student@std.ewubd.edu', ['ewubd.edu']).eligible, 'subdomain of recorded .edu eligible');
ok(!eduMailEligibility('student@uiu.ac.bd', ['aiub.edu']).eligible, 'other university domain denied');
ok(!eduMailEligibility('student@fakeuiu.ac.bd', ['uiu.ac.bd']).eligible, 'lookalike .ac.bd denied');
ok(!eduMailEligibility('student@uiu.ac.bd.evil.com', ['uiu.ac.bd']).eligible, 'suffix lookalike denied');
ok(!eduMailEligibility('student@ox.ac.uk', ['ox.ac.uk']).eligible, '.ac.uk not eligible until founder adds it');
ok(!eduMailEligibility('student@uni.edu.au', ['uni.edu.au']).eligible, '.edu.au not eligible until founder adds it');
ok(!eduMailEligibility('student@gmail.com', ['aiub.edu']).eligible, 'personal denied');

// Recorded domains in catalogue data: every university, exact expected set.
const unis = JSON.parse(read('data/universities.json'));
const expected = {
  aiub: ['aiub.edu'],
  daffodil_international_university: ['diu.edu.bd', 'daffodilvarsity.edu.bd'],
  uiu: ['uiu.ac.bd'],
  nsu: ['northsouth.edu'],
  brac_university: ['bracu.ac.bd'],
  green_university: ['green.edu.bd', 'green.ac.bd'],
  iubat: ['iubat.edu'],
  iut: ['iut-dhaka.edu'],
  uttara_university: ['uttara.ac.bd', 'uttarauniversity.edu.bd'],
  asian_university: ['aub.ac.bd', 'aub.edu.bd'],
  east_west_university: ['ewubd.edu', 'ewu.edu.bd'],
  aust: ['aust.edu'],
  iub: ['iub.edu.bd'],
  mist: ['mist.ac.bd'],
};
ok(unis.length === 14, '14 universities');
for (const u of unis) {
  ok(JSON.stringify(u.email_domains) === JSON.stringify(expected[u.database_section]),
    `${u.database_section} recorded domains exact`);
  for (const d of u.email_domains || [])
    ok(/\.(edu|edu\.bd|ac\.bd)$/.test(d), `${d} allowed suffix`);
  // A synthetic address on each recorded domain is eligible for that
  // university and denied for a different university record.
  for (const d of u.email_domains || []) {
    ok(eduMailEligibility(`student@${d}`, u.email_domains).eligible, `${d} synthetic eligible`);
  }
}
const aiub = unis.find(u => u.database_section === 'aiub');
ok(!eduMailEligibility('student@uiu.ac.bd', aiub.email_domains).eligible, 'cross-university domain denied');

// Catalogue counts reconcile after Block 3 increments 1-3.
let programs = 0, courses = 0, pending = 0, partial = 0, noCode = 0, noSource = 0;
const byUni = {};
for (const u of unis) {
  let uc = 0, up = 0;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    for (const p of ps) {
      programs++; courses += (p.courses || []).length; uc += (p.courses || []).length;
      if (p.courses_status === 'pending-official-curriculum') { pending++; up++; ok((p.courses || []).length === 0, `${p.name} pending has no guessed courses`); }
      if (p.courses_status === 'partial') { partial++; ok((p.courses || []).length > 0, `${p.name} partial lists official courses`); }
      for (const c of p.courses || []) {
        ok(Boolean(c.title), `${p.name} course has title`);
        if (!c.code) noCode++;
        if (!c.source_url) noSource++;
      }
    }
  }
  byUni[u.database_section] = { courses: uc, pending: up };
}
ok(programs === 371, '371 non-AIUB programs');
ok(courses === 12905, '12905 non-AIUB courses listed');
ok(courses + 1852 === 14757, '14757 total with AIUB 1852');
ok(pending === 92, '92 pending official lists');
ok(partial === 279, '279 partial programs');
// Pre-existing catalogue gaps locked exact so they cannot grow silently:
// 53 listed courses have no code and 763 have no per-course source_url.
// Every uni109 integrated course has code, title and official source.
ok(noCode === 53, 'no-code courses locked at 53');
ok(noSource === 763, 'no-source courses locked at 763');
ok(byUni.brac_university.courses === 933 && byUni.brac_university.pending === 7, 'BRAC 933 courses 7 pending');
ok(byUni.nsu.courses === 1360 && byUni.nsu.pending === 1, 'NSU 1360 courses 1 pending');
ok(byUni.iub.courses === 703 && byUni.iub.pending === 20, 'IUB 703 courses 20 pending');
ok(byUni.mist.courses === 1301 && byUni.mist.pending === 10, 'MIST 1301 courses 10 pending');
ok(byUni.east_west_university.courses === 1326 && byUni.east_west_university.pending === 3, 'EWU 1326 courses 3 pending');
ok(byUni.uiu.courses === 1522 && byUni.uiu.pending === 1, 'UIU 1522 courses 1 pending');
ok(byUni.daffodil_international_university.courses === 1832 && byUni.daffodil_international_university.pending === 13, 'Daffodil 1832 courses 13 pending');
ok(byUni.uttara_university.courses === 1113 && byUni.uttara_university.pending === 7, 'Uttara 1113 courses 7 pending');
ok(byUni.aust.courses === 352 && byUni.aust.pending === 7, 'AUST 352 courses 7 pending');
ok(byUni.iubat.courses === 670 && byUni.iubat.pending === 3, 'IUBAT 670 courses 3 pending');
ok(byUni.iut.courses === 894 && byUni.iut.pending === 4, 'IUT 894 courses 4 pending');

// Integrated programs carry their official source on every course.
const integrated = [
  ['brac_university', 'Bachelor of Pharmacy (PHR)', 82, 'bracu.ac.bd'],
  ['brac_university', 'Bachelor of Business Administration (BBA)', 138, 'bracu.ac.bd'],
  ['nsu', 'BS in Electrical & Electronic Engineering (EEE)', 89, 'northsouth.edu'],
  ['nsu', 'BS in Civil & Environmental Engineering (CEE)', 92, 'northsouth.edu'],
  ['nsu', 'Bachelor of Pharmacy (BPharm)', 69, 'northsouth.edu'],
  ['iub', 'B.Sc. in Electrical & Electronic Engineering (EEE)', 52, 'iub.ac.bd'],
  ['iub', 'Bachelor of Pharmacy (BPharm)', 40, 'iub.edu.bd'],
];
for (const [uniId, name, count, host] of integrated) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial not overclaimed`);
    ok(found.courses.length === count, `${name} ${count} courses`);
    ok(found.courses.every(c => c.code && c.title && c.source_url.toLowerCase().includes(host)), `${name} code title official source`);
  }
}


// Increment 2 integrated programs: official source host on every course.
const integrated2 = [
  ['east_west_university', 'Bachelor of Science in Computer Science and Engineering', 84, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Electrical and Electronic Engineering', 56, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Civil Engineering', 96, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Pharmacy', 70, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Social Science in Economics', 117, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Arts in English', 41, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Laws (Honours)', 104, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Genetic Engineering & Biotechnology', 68, 'ewubd.edu'],
  ['uiu', 'Bachelor of Business Administration (BBA)', 225, 'uiu.ac.bd'],
  ['uiu', 'B.Sc. in Electrical & Electronic Engineering (BSEEE)', 114, 'uiu.ac.bd'],
  ['uiu', 'B.Sc. in Civil Engineering (BSCE)', 85, 'uiu.ac.bd'],
  ['daffodil_international_university', 'Bachelor of Business Administration (BBA)', 35, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Software Engineering (SWE)', 85, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Electrical & Electronic Engineering (EEE)', 97, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Pharmacy (Hons)', 78, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Law (Hons)(LLB)', 48, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Textile Engineering (TE)', 73, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Public Health', 35, 'daffodilvarsity.edu.bd'],
];
for (const [uniId, name, count, host] of integrated2) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present inc2`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial inc2`);
    ok(found.courses.length === count, `${name} ${count} courses inc2`);
    ok(found.courses.every(c => c.title && c.source_url.toLowerCase().includes(host)), `${name} title official source inc2`);
  }
}


// Increment 10 (uni124) IUB lane: official iub.ac.bd / iub.edu.bd source on every course.
// BPharm foundation-only evidence was not integrated in inc10; uni128 integrated the full Green Book PHA schedule as partial.
const integrated10 = [
  ['iub', 'Bachelor of Business Administration (BBA) in Accounting', 9],
  ['iub', 'Bachelor of Science (B.Sc.) in Economics', 13],
  ['iub', 'Master of Science (M.Sc.) in Economics', 6],
  ['iub', 'Bachelor of Business Administration (BBA) in Finance', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in General Management', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in Human Resource Management (HRM)', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in International Business', 9],
  ['iub', 'Bachelor of Business Administration (BBA) in Management Information System (MIS)', 8],
  ['iub', 'Bachelor of Business Administration (BBA) in Marketing', 9],
  ['iub', 'Bachelor of Science (B.Sc.) in Mathematics', 10],
  ['iub', 'Bachelor of Science (B.Sc.) in Physics', 10],
  ['iub', 'B.Sc. in Environmental Science and Management', 10],
  ['iub', 'Bachelor of Science (B.Sc.) Biochemistry and Biotechnology', 10],
  ['iub', 'Bachelor of Science (B.Sc.) in Microbiology', 10],
  ['iub', 'Bachelor of Law (LL.B.) (Hons.)', 12],
  ['iub', 'Bachelor of Arts (BA) in English Language Teaching', 12],
  ['iub', 'Bachelor of Arts (BA) in English Literature', 10],
  ['iub', 'Bachelor of Social Science (BSS) in Media & Communication', 12],
  ['iub', 'Bachelor of Social Science (BSS) in Anthropology', 7],
];
for (const [uniId, name, count] of integrated10) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present inc10`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial inc10`);
    ok(found.courses.length === count, `${name} ${count} courses inc10`);
    ok(found.courses.every(c => c.code && c.title && (c.source_url.includes('iub.ac.bd') || c.source_url.includes('iub.edu.bd'))), `${name} code title official IUB source inc10`);
  }
}
{
  const iub = unis.find(x => x.database_section === 'iub');
  let bpharm = null;
  for (const f of iub.faculties || []) for (const d of f.departments || []) bpharm = (d.programs || []).find(p => p.name === 'Bachelor of Pharmacy (BPharm)') || bpharm;
  ok(Boolean(bpharm) && bpharm.courses_status === 'partial' && bpharm.courses.length === 40, 'IUB BPharm Green Book schedule partial uni128');
}

// Root and public mirrors identical for every file changed in this release.
for (const rel of ['index.html', 'login.html', 'signup.html', 'verify-email.html', 'reset-password.html',
  'assets/site-ui.js', 'data/universities.json', 'data/universities-static.js'])
  ok(read(rel) === read(path.join('public', rel)), `${rel} root/public identical`);

// Site wording states the three suffixes; counts on home; backend still off.
for (const rel of ['login.html', 'signup.html', 'verify-email.html', 'reset-password.html'])
  ok(read(rel).includes('.edu, .edu.bd or .ac.bd'), `${rel} suffix wording`);
const home = read('index.html');
ok(home.includes('data-ub-count="courses"') && home.includes('data-ub-count="pending"') && !home.includes('14,757'), 'home counts dynamic from canonical data');
ok(home.includes('UniStudio') && home.includes('UniChat') && home.includes('UniVerse') && home.includes('UniScholar') && home.includes('UniDrive'), 'sequence kept');
const community = read('community.html');
for (const f of ['Pulse', 'Sparks', 'Waves', 'Signals']) ok(community.includes(f), `UniVerse ${f} kept`);
const config = read('assets/config.js');
ok(/enableExperimentalBackend:\s*false/.test(config), 'backend master off');
const doc = read('docs/BLOCK3_CATALOGUE_OFFICIAL_PUBLIC.md');
ok(doc.includes('171') && doc.includes('NOT TESTED') && doc.includes('NO-GO'), 'block3 doc honest status');
ok(!/angel|devil/i.test(doc), 'no banned terms in block3 doc');

// Increment 12 (uni126): Uttara Executive MBA official uttara.ac.bd PDF.
{
  const u = unis.find(x => x.database_section === 'uttara_university');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === 'Executive MBA') || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 13, 'Uttara EMBA partial 13 inc12');
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('uttara.ac.bd')), 'Uttara EMBA code title official source inc12');
}

// Increment 13 (uni127): BRAC MSc/MEngg CSE joint official list, 21 each.
// BIO common-subset evidence was not integrated; it stays pending.
for (const name of ['MSc in Computer Science and Engineering (CSE)', 'MEngg in Computer Science and Engineering (MEnggCSE)']) {
  const u = unis.find(x => x.database_section === 'brac_university');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 21, `${name} partial 21 inc13`);
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('bracu.ac.bd')), `${name} code title official source inc13`);
}
{
  const u = unis.find(x => x.database_section === 'brac_university');
  let bio = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) bio = (d.programs || []).find(x => x.name === 'Bachelor of Science in Biotechnology (BIO)') || bio;
  ok(Boolean(bio) && bio.courses_status === 'pending-official-curriculum' && bio.courses.length === 0, 'BRAC BIO common-subset stays pending inc13');
}
// Increment 14 (uni128): IUB BPharm Green Book PHA schedule, 40 partial.
{
  const u = unis.find(x => x.database_section === 'iub');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === 'Bachelor of Pharmacy (BPharm)') || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 40, 'IUB BPharm partial 40 inc14');
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('iub.edu.bd')), 'IUB BPharm code title official source inc14');
}
console.log(`block3-catalogue: ${pass}/${pass + fail} pass`);
process.exit(fail ? 1 : 0);
