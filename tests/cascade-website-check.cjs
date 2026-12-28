const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const cascade = require('../assets/cascade-preview.js');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

assert.equal(cascade.plan(cascade.SCENARIOS.calculate.question).layer, 1);
assert.equal(cascade.plan(cascade.SCENARIOS.document.question).layer, 2);
assert.equal(cascade.plan(cascade.SCENARIOS.code.question).model, 'DevBuddy');
assert.equal(cascade.plan(cascade.SCENARIOS.writing.question).model, 'WriteBuddy');
const hard = cascade.plan(cascade.SCENARIOS.research.question);
assert.equal(hard.layer, 4);
assert.equal(hard.verifier, true);
assert.deepEqual(hard.usedLayers, [0, 4, 5]);
const unsafe = cascade.plan(cascade.SCENARIOS.unsafe.question);
assert.equal(unsafe.layer, 0);
assert.equal(unsafe.cacheable, false);
assert.equal(unsafe.backendConnected, false);
assert.match(unsafe.claim, /benchmark/);

for (const p of ['index.html','ai.html','assets/update.js','assets/site-polish.css','assets/cascade-preview.js']) {
  assert.equal(read(p), read('public/' + p), p + ' root/public sync');
}
const ai = read('ai.html');
assert.match(ai, /id="cascadePlanner"/);
assert.match(ai, /assets\/cascade-preview\.js\?v=20261227-run22/);
assert.match(ai, /chat stays closed/);
assert.match(ai, /placeholder="Ask Buddy anything… chat opens when Buddy connects" disabled/);
assert.equal((ai.match(/data-buddy-model=/g) || []).length, 4);
const home = read('index.html');
assert.match(home, /All-in-one, designed to reduce copies/);
assert.match(home, /accounts, uploads, downloads and live AI are not connected/);
const update = read('assets/update.js');
assert.match(update, /ubAllInOneStrip/);
assert.match(update, /smoothfix/);
assert.doesNotMatch(update, /smooth60/);
for (const page of ['welcome','library','courses','community','messages','videos','alumni','saved','upload','dashboard','help','transparency']) {
  assert.match(update, new RegExp("'" + page + "'"), page + ' shared strip');
}
assert.match(read('assets/config.js'), /enableExperimentalBackend: false/);
assert.doesNotMatch(ai + home, /beats (ChatGPT|Gemini|Claude|DeepSeek)|production-ready/i);
console.log('cascade-website PASS');

assert.doesNotMatch(ai, /Failure review|Cascade layers|Stop at layer/);
assert.match(ai, /How Buddy plans an answer/);
assert.doesNotMatch(read('assets/cascade-preview.js'), /Stop at layer|Relative resource estimate|Context budget/);
console.log('cascade public-summary PASS');
