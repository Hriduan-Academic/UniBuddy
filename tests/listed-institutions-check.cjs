// Listed Institutions gate (uni112): rename, footer Exam mode under You,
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
      ok(s.includes('<h3>You</h3><a href="exam-mode">Exam mode</a>'), pre + page + ' Exam mode under You');
      const study = s.split('<h3>Study</h3>')[1]?.split('<h3>You</h3>')[0] || '';
      ok(!study.includes('exam-mode'), pre + page + ' Exam mode not under Study');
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
  ok(ui.includes("['You', [['Exam mode','exam-mode','exam']"), pre + 'drawer Exam mode under You');
}
global.window = {};
require(path.join(root, 'assets/institutions-registry.js'));
require(path.join(root, 'assets/institutions-meta.js'));
require(path.join(root, 'data/universities-static.js'));
const reg = window.UniBuddy_INSTITUTIONS_REGISTRY;
const meta = window.UniBuddy_INSTITUTIONS_META;
const cat = window.UniBuddy_UNIVERSITIES;
ok(reg.length === 271, 'registry listed-only 271 got ' + reg.length);
ok(cat.length === 14, 'catalogue institutions 14');
ok(reg.length + cat.length === 285, 'total listed 285');
const count = (f) => reg.filter(f).length;
ok(count(e => e.type === 'university' && e.sector === 'private') === 105, 'registry private universities 105 (117 minus 12 catalogue)');
ok(count(e => e.type === 'university' && e.sector === 'public') === 61, 'registry public universities 61');
ok(count(e => e.type === 'medical-college') === 105, 'registry medical colleges 105');
ok(count(e => e.type === 'medical-college' && e.sector === 'public') === 37, 'public medical 37');
ok(count(e => e.type === 'medical-college' && e.sector === 'private') === 68, 'private medical 68');
ok(new Set(reg.map(e => e.name)).size === reg.length, 'registry names unique');
ok(Object.keys(meta).length === 14, 'meta covers 14 catalogue institutions');
for (const u of cat) ok(!!meta[u.isolation.university_id], 'meta for ' + u.name);
console.log(`listed-institutions ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
