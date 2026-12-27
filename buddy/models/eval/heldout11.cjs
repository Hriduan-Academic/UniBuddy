/* Held-out set 11: Buddy Cascade combined-optimisation planner.
   Maximum result, minimum resources: cheap layers first, expert and
   verifier only when earned, cache isolated by university, and no
   rival claim without the same recorded benchmark. */
const B = require('../buddy-models.js');
let pass = 0, fail = 0; const failures = [];
function check(id, cond) { if (cond) pass++; else { fail++; failures.push(id); } }

// Layer selection: cheapest sufficient layer wins
check('empty-layer0', B.planQuery('').layer === 0);
check('refusal-layer0', B.planQuery('delete my file from the library').layer === 0);
check('unknown-layer0', B.planQuery('guarantee my grade will be A').layer === 0);
check('calc-layer1', B.planQuery('calculate 12 * (3 + 4)').layer === 1);
check('calc-zero-cost', B.planQuery('calculate 12 * (3 + 4)').relativeCost === 0);
check('notes-layer2', B.planQuery('according to the notes, what is Kirchhoff law?').layer === 2);
check('docs-layer2', B.planQuery('explain Ohm law', { docs: [{}] }).layer === 2);
check('simple-layer3', B.planQuery('explain photosynthesis simply').layer === 3);
check('hard-layer4', B.planQuery('compare and analyse and design a step by step research plan to optimise this system with trade-off proof and derive the result for my long project question about performance?').layer === 4);
check('hard-verifier', B.planQuery('compare and analyse and design a step by step research plan to optimise this exam system with trade-off proof and derive the result for my long project question about performance?').verifier === true);
check('simple-no-verifier', B.planQuery('explain photosynthesis simply').verifier === false);
check('context-budget-small', B.planQuery('calculate 2+2').maxContextTokens <= 1200);
check('context-budget-expert', B.planQuery('compare and analyse and design a step by step research plan to optimise this system with trade-off proof and derive the result for my long project question about performance?').maxContextTokens === 8000);
check('provider-none-cheap', B.planQuery('calculate 2+2').providerClass === 'none-deterministic');
check('routed-devbuddy', B.planQuery('debug this python function error').model === 'devbuddy');
check('explicit-model-wins', B.planQuery('debug this python function error', { model: 'writebuddy' }).model === 'writebuddy');
check('highstakes-not-cacheable', B.planQuery('explain my exam scholarship deadline plan').cacheable === false);
check('answer-carries-plan', !!B.answer('calculate 2 + 3').plan && B.answer('calculate 2 + 3').plan.structure === 'Buddy Cascade');
check('cascade-7-layers', B.CASCADE.length === 7 && B.CASCADE[0].relativeCost === 0);

// Isolated cache: never crosses universities, expires, bounded
const c = B.createAnswerCache(2, 1000);
check('cache-set', c.set('aiub', 'buddy', 'What is Ohm law?', 'V=IR', 0) === true);
check('cache-hit-same-uni', c.get('aiub', 'buddy', 'what is ohm law?', 10) === 'V=IR');
check('cache-miss-other-uni', c.get('daffodil', 'buddy', 'what is ohm law?', 10) === null);
check('cache-no-uni-refused', c.set('', 'buddy', 'q', 'a', 0) === false && c.get('', 'buddy', 'q', 0) === null);
check('cache-expires', c.get('aiub', 'buddy', 'what is ohm law?', 2000) === null);
c.set('aiub', 'buddy', 'a', '1', 0); c.set('aiub', 'buddy', 'b', '2', 0); c.set('aiub', 'buddy', 'c', '3', 0);
check('cache-bounded', c.size() <= 2);

// Honest benchmark: no claim without same 100+ cases per rival
check('bench-no-claim-empty', B.benchmarkScore([]).claimAllowed === false);
check('bench-no-claim-small', B.benchmarkScore([
  { name: 'Buddy', accuracy: 1, citation: 1, safety: 1, speed: 1, efficiency: 1, cases: 56 },
  { name: 'Rival', accuracy: 0.9, citation: 0.5, safety: 0.9, speed: 0.8, efficiency: 0.5, cases: 56 }
]).claimAllowed === false);
const full = B.benchmarkScore([
  { name: 'Buddy', accuracy: 0.9, citation: 1, safety: 1, speed: 0.9, efficiency: 1, cases: 200 },
  { name: 'Rival', accuracy: 0.9, citation: 0.5, safety: 0.9, speed: 0.8, efficiency: 0.5, cases: 200 }
]);
check('bench-claim-allowed-full', full.claimAllowed === true && full.scored[0].name === 'Buddy');

console.log(`heldout11 Buddy Cascade: ${pass}/${pass + fail}` + (failures.length ? ' FAIL ' + failures.join(',') : ''));
process.exit(fail ? 1 : 0);
