// Listed Institutions gate (uni112, footer corrected uni114 founder 18:01
// Exam mode back in Study, My requests added to You): rename,
// registry counts, filters present, dead-end course-list path.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) pass++; else { fail++; console.log('FAIL', label); } };
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

for (const pre of ['', 'public/']) {
  const pages = fs.readdirSync(path.join(root, pre || '.')).filter(f => f.endsWith('.html'));
  ok(pages.length > 60, pre + 'pages present ' + pages.length);
  for (const page of pages) {
    const s = read(pre + page);
    if (s.includes('ub-footer-cols')) {
      ok(s.includes('<a href="universities">Listed Institutions</a>'), pre + page + ' footer Listed Institutions');
      ok(!s.includes('<a href="universities">Universities</a>'), pre + page + ' no old footer label');
      const study = s.split('<h3>Study</h3>')[1]?.split('<h3>You</h3>')[0] || '';
      ok(study.includes('<a href="exam-mode">Exam mode</a>'), pre + page + ' Exam mode under Study');
      const you = s.split('<h3>You</h3>')[1]?.split('<h3>UniVerse</h3>')[0] || '';
      ok(!you.includes('exam-mode'), pre + page + ' Exam mode not under You');
      ok(you.includes('<a href="request-board">My requests</a>'), pre + page + ' My requests under You');
    }
  }
  const uni = read(pre + 'universities.html');
  ok(uni.includes('Listed Institutions · UniBuddy'), pre + 'title');
  for (const id of ['institutionSector','institutionType','institutionDivision','institutionAccreditation','institutionCredit'])
    ok(uni.includes('id="' + id + '"'), pre + 'filter ' + id);
  ok(uni.includes('ends at course lists'), pre + 'dead-end wording');
  ok(uni.includes('assets/institutions-registry.js'), pre + 'registry loaded');
  const hier = read(pre + 'assets/hierarchy.js');
  ok(hier.includes('via=listed') && hier.includes('if (!viaListed) bits.push'), pre + 'dead-end folder text gate');
  ok(!hier.includes("link('Universities'"), pre + 'no old breadcrumb');
  const ui = read(pre + 'assets/site-ui.js');
  ok(ui.includes("['Listed Institutions','universities','uni']"), pre + 'drawer rename');
  ok(ui.includes("['Exam mode','exam-mode','exam']"), pre + 'drawer Exam mode present');
  ok(!ui.includes("['You', [['Exam mode'"), pre + 'drawer Exam mode not under You');
  ok(ui.includes("['My requests','request-board','inbox']"), pre + 'drawer My requests');
  ok(uni.includes('Why some degrees and courses say pending'), pre + 'pending explanation');
  // Founder 2026-12-29 20:31: National colleges hidden for now, reversible.
  ok(!uni.includes('national-college'), pre + 'National filter option removed');
  ok(!uni.includes('National University colleges:'), pre + 'National panel removed');
  ok(hier.includes("entry.type !== 'national-college'"), pre + 'National entries hidden in render/search/count');
  // Founder screenshot 2026-12-29: dropdowns compact, no overlap, responsive.
  const polish = read(pre + 'assets/site-polish.css');
  ok(polish.includes('.ub-search-form .ub-filter-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))'), pre + 'filter row 5-col grid');
  ok(polish.includes('@media(max-width:640px)') && polish.includes('.ub-search-form .ub-filter-row{grid-template-columns:repeat(2,minmax(0,1fr))'), pre + 'filter row 2-col phone');
  ok(polish.includes('.ub-search-form .ub-filter-row select{width:100%;min-width:0;min-height:44px'), pre + 'filter selects full cell 44px');
  ok(uni.includes('site-polish.css?v=20261230-uni119'), pre + 'uni119 css cache-bust');
}
global.window = {};
require(path.join(root, 'assets/institutions-registry.js'));
require(path.join(root, 'assets/institutions-meta.js'));
require(path.join(root, 'data/universities-static.js'));
const reg = window.UniBuddy_INSTITUTIONS_REGISTRY;
const meta = window.UniBuddy_INSTITUTIONS_META;
const cat = window.UniBuddy_UNIVERSITIES;
ok(reg.length === 2569, 'registry listed-only 2569 got ' + reg.length);
ok(cat.length === 14, 'catalogue institutions 14');
ok(reg.length + cat.length === 2583, 'registry data retained 2583 incl hidden National');
ok(reg.filter(e => e.type !== 'national-college').length + cat.length === 285, 'visible listed total 285');
const count = (f) => reg.filter(f).length;
ok(count(e => e.type === 'university' && e.sector === 'private') === 105, 'registry private universities 105 (117 minus 12 catalogue)');
ok(count(e => e.type === 'university' && e.sector === 'public') === 61, 'registry public universities 61');
ok(count(e => e.type === 'medical-college') === 105, 'registry medical colleges 105');
ok(count(e => e.type === 'medical-college' && e.sector === 'public') === 37, 'public medical 37');
ok(count(e => e.type === 'medical-college' && e.sector === 'private') === 68, 'private medical 68');
ok(new Set(reg.filter(e => e.type !== 'national-college').map(e => e.name)).size ===
  reg.filter(e => e.type !== 'national-college').length, 'university/medical names unique');
const nu = reg.filter(e => e.type === 'national-college');
ok(nu.length === 2298, 'National University colleges 2298 got ' + nu.length);
ok(nu.filter(e => e.sector === 'public').length === 601, 'NU government colleges 601');
ok(nu.filter(e => e.sector === 'private').length === 1697, 'NU non-government colleges 1697');
ok(new Set(nu.map(e => e.nuCode)).size === 2298, 'NU college codes unique');
ok(nu.every(e => e.division && e.district && e.nuCode), 'NU division/district/code on every college');
ok(nu.filter(e => e.eiin).length === 2002, 'NU EIIN recorded where official export states it');
ok(Object.keys(meta).length === 14, 'meta covers 14 catalogue institutions');
for (const u of cat) ok(!!meta[u.isolation.university_id], 'meta for ' + u.name);
console.log(`listed-institutions ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
