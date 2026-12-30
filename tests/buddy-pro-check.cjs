const fs = require('node:fs');
let checks = 0, failures = 0;
const ok = (c, m) => { checks++; if (!c) { failures++; console.log('FAIL', m); } };
const read = p => fs.readFileSync(p, 'utf8');
for (const f of ['ai.html', 'public/ai.html']) {
  const s = read(f);
  ok(s.includes('data-buddy-model="Buddy Pro"'), f + ' card');
  ok(s.includes('<option>Buddy Pro</option>'), f + ' picker');
  ok(s.includes('<option value="Buddy Pro">Buddy Pro</option>'), f + ' planner');
  ok(/Buddy Pro[^<]*not connected|not connected[^<]*Buddy Pro|Buddy Pro is the premium/.test(s), f + ' honest');
  ok(s.includes('no payments'), f + ' no payments');
  for (const n of ['Buddy', 'DevBuddy', 'WriteBuddy', 'StudyBuddy']) ok(s.includes(n), f + ' keeps ' + n);
  ok(!/Buddy (Nano|Mini|Standard|Think|Vision|Instant)\b/.test(s), f + ' no banned variant');
}
const reg = require('../assets/model-registry.js');
ok(reg.BUDDY_MODELS ? reg.BUDDY_MODELS.some(m => m.displayName === 'Buddy Pro') : read('assets/model-registry.js').includes("displayName: 'Buddy Pro'"), 'registry Buddy Pro');
const tools = require('../assets/buddy-scholar-tools.js');
ok(tools.MODELS.includes('Buddy Pro'), 'scholar models');
ok(tools.CAPABILITIES['Buddy Pro'].includes('scholar.citedBy'), 'scholar citedBy');
const c = require('../backend/buddy-readiness/contracts.cjs');
ok(c.MODELS.join(',') === 'Buddy,DevBuddy,WriteBuddy,StudyBuddy,Buddy Pro', 'readiness canonical');
const models = require('../buddy/models/buddy-models.js');
ok(JSON.stringify(models).includes('Buddy Pro') || read('buddy/models/buddy-models.js').includes("name: 'Buddy Pro'"), 'preview models');
ok(fs.existsSync('buddy/models/prompts/buddy-pro.md'), 'prompt file');
ok(read('docs/BUDDY_PRO.md').includes('fifth canonical'), 'doc');
ok(read('assets/catalogue-totals.js').includes("const BUILD = 'uni140'"), 'build marker');
ok(read('assets/site-ui.js').includes('Buddy Pro'), 'search index');
console.log(`buddy-pro: ${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
