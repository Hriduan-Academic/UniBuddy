// Uni121: headline and footer counts come from one source,
// assets/catalogue-totals.js. Static HTML fallback must match it exactly,
// every shell page loads it before site-ui, and the build marker is uni121.
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const fmt = v => Number(v).toLocaleString('en-US');

for (const base of [R, path.join(R, 'public')]) {
  const pre = base === R ? '' : 'public/';
  const totalsSrc = fs.readFileSync(path.join(base, 'assets/catalogue-totals.js'), 'utf8');
  const grab = key => {
    const m = totalsSrc.match(new RegExp(key + ':\\s*(\\d+)'));
    return m ? Number(m[1]) : null;
  };
  const totals = {};
  for (const key of ['universities', 'faculties', 'departments', 'programs', 'courses', 'pending', 'partial']) {
    totals[key] = grab(key);
    ok(Number.isInteger(totals[key]) && totals[key] > 0, pre + 'totals ' + key);
  }
  ok(totalsSrc.includes("build: 'uni121'"), pre + 'build marker uni121 in totals');
  ok(totals.courses === 14484 && totals.pending === 115 && totals.departments === 213 && totals.programs === 396,
    pre + 'one total reconciles 213/396/14484/115');

  const idx = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  for (const key of ['universities', 'faculties', 'departments', 'programs', 'courses', 'pending']) {
    ok(idx.includes(`<strong data-ub-count="${key}">${fmt(totals[key])}</strong>`),
      pre + 'home headline ' + key + ' fallback matches single source');
  }
  ok(!idx.includes('uni108'), pre + 'home build marker no longer uni108');
  ok(idx.includes('events-carousel.css?v=20261230-uni121') && idx.includes('events-carousel.js?v=20261230-uni121'),
    pre + 'carousel cache-bust uni121');

  const siteUi = fs.readFileSync(path.join(base, 'assets/site-ui.js'), 'utf8');
  ok(siteUi.includes('UniBuddy_CATALOGUE_TOTALS'), pre + 'site-ui reads single source');
  ok(siteUi.includes('ub-build-marker'), pre + 'footer build marker rendered');
  ok(siteUi.includes('data-ub-campus="courses"'), pre + 'footer campus counts from single source');

  // Every page that loads site-ui loads totals first, both at uni121.
  for (const page of fs.readdirSync(base).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(base, page), 'utf8');
    if (!html.includes('site-ui.js')) continue;
    const t = html.indexOf('catalogue-totals.js?v=20261230-uni121');
    const u = html.indexOf('site-ui.js?v=20261230-uni121');
    ok(t !== -1 && u !== -1 && t < u, pre + page + ' totals before site-ui uni121');
  }
}
console.log(`catalogue-totals ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
