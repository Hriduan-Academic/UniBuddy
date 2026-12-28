/* Integrity core eval — synthetic only, no real student text. */
'use strict';
const assert = require('assert');
const core = require('./integrity-core.js');
const a = 'students who revise in short sessions remember more over time and score higher in quizzes';
assert(core.similarity(a, a) > 0.9, 'identical text high similarity');
assert(core.similarity(a, 'the campus library opens early for quiet morning study groups') < 0.2,
  'unrelated text low similarity');
assert.deepStrictEqual(core.lockedTokens('In 2025 scores rose 18% [4] doi 10.1038/nature14539'),
  ['2025', '18%', '[4]', '10.1038/nature14539']);
assert.strictEqual(core.aiSignalBand(10), 'low');
assert.strictEqual(core.aiSignalBand(50), 'mixed');
assert.strictEqual(core.aiSignalBand(90), 'high');
assert.strictEqual(core.TIERS.length, 3);
assert.strictEqual(core.TIERS[0].status, 'live');
console.log('integrity-eval: 8/8 passed');
