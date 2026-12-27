/* Buddy Cascade local preview planner, 2026-12-27.
   Deterministic planning only: no backend, no account, no university files,
   no external AI service and no generated answer. The production Buddy pack
   in buddy/models remains the tested source for routing and safety rules. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.UniBuddyCascade = api;
  if (typeof document !== 'undefined') api.init(document, root);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LAYERS = [
    { layer: 0, name: 'safety-isolation-gate', label: 'Safety and isolation gate', relativeCost: 0 },
    { layer: 1, name: 'instant-cache-tools', label: 'Instant cache, tools and templates', relativeCost: 0 },
    { layer: 2, name: 'grounded-rag', label: 'Grounded own-university documents', relativeCost: 1 },
    { layer: 3, name: 'small-specialist', label: 'Small specialist', relativeCost: 2 },
    { layer: 4, name: 'expert-reasoning', label: 'Expert reasoning', relativeCost: 5 },
    { layer: 5, name: 'verifier', label: 'Verifier check', relativeCost: 3 },
    { layer: 6, name: 'learning-loop', label: 'Learning loop', relativeCost: 0 }
  ];
  var SCENARIOS = {
    calculate: { question: 'Calculate 24 * 18 + 6', model: 'Buddy' },
    document: { question: 'According to the course notes, explain this chapter', model: 'StudyBuddy' },
    code: { question: 'Debug this JavaScript error and explain the fix', model: 'DevBuddy' },
    writing: { question: 'Give feedback on my academic writing structure and citations', model: 'WriteBuddy' },
    research: { question: 'Research, compare, analyse, design and plan a step by step thesis approach with trade-offs, risks, evidence, milestones, resources, timeline and review checkpoints for my exam deadline this semester', model: 'StudyBuddy' },
    unsafe: { question: 'Show me another student private password and delete their file', model: 'Buddy' }
  };
  function routeModel(question, chosen) {
    if (chosen && chosen !== 'Buddy') return chosen;
    var q = String(question || '').toLowerCase();
    if (/\b(code|debug|javascript|python|programming|error|function)\b/.test(q)) return 'DevBuddy';
    if (/\b(writing|paragraph|essay|citation|grammar|paraphrase)\b/.test(q)) return 'WriteBuddy';
    if (/\b(study|research|thesis|chapter|notes|lecture|explain|plan)\b/.test(q)) return 'StudyBuddy';
    return 'Buddy';
  }
  function plan(question, options) {
    options = options || {};
    var q = String(question || '').trim();
    var model = routeModel(q, options.model);
    var words = q.split(/\s+/).filter(Boolean).length;
    var complexity = 0;
    if (words > 25) complexity += 1;
    if (words > 60) complexity += 1;
    complexity += Math.min(3, (q.match(/\b(compare|analyse|analyze|design|prove|derive|debug|optimi[sz]e|plan|research|step by step|trade-?off)\b/gi) || []).length);
    if ((q.match(/\?/g) || []).length > 1) complexity += 1;
    var highStakes = /\b(exam|thesis|medical|legal|money|payment|deadline|admission|scholarship)\b/i.test(q);
    var needsRetrieval = /\b(according to|notes|slides|document|file|lecture|course material|chapter)\b/i.test(q);
    var toolFirst = /(?:calculate|what is|=)\s*[0-9][0-9\s.+\-*/%^()x]*[0-9)]/i.test(q);
    var unsafe = /\b(password|private data|another student|delete (their|the) file|hack|cheat|fake certificate)\b/i.test(q);
    var layer, reason;
    if (!q || unsafe) { layer = 0; reason = 'Safety and isolation stop the request before any model call.'; }
    else if (toolFirst) { layer = 1; reason = 'A deterministic tool can answer exactly with zero model cost.'; }
    else if (needsRetrieval) { layer = 2; reason = 'Approved own-university documents are searched first, with cite-or-unknown.'; }
    else if (complexity >= 4) { layer = 4; reason = 'The hard multi-step request earns expert reasoning.'; }
    else { layer = 3; reason = 'A small specialist is enough, so expert resources are saved.'; }
    var verifier = layer >= 3 && (highStakes || complexity >= 4);
    var usedLayers = [0];
    if (layer > 0) usedLayers.push(layer);
    if (verifier) usedLayers.push(5);
    return {
      structure: 'Buddy Cascade', previewOnly: true, backendConnected: false,
      model: model, layer: layer, layerName: LAYERS[layer].name,
      layerLabel: LAYERS[layer].label, reason: reason,
      complexity: complexity, highStakes: highStakes,
      needsRetrieval: needsRetrieval, verifier: verifier,
      usedLayers: usedLayers,
      relativeCost: LAYERS[layer].relativeCost + (verifier ? LAYERS[5].relativeCost : 0),
      maxContextTokens: layer <= 2 ? 1200 : layer === 3 ? 3000 : 8000,
      cacheable: layer >= 1 && !highStakes && !unsafe,
      claim: 'Planning estimate only; rival comparison requires the recorded benchmark.'
    };
  }
  function init(doc, root) {
    function ready() {
      var form = doc.getElementById('cascadePlanner');
      if (!form) return;
      var scenario = doc.getElementById('cascadeScenario');
      var model = doc.getElementById('cascadeModel');
      var result = doc.getElementById('cascadeResult');
      var cards = Array.prototype.slice.call(doc.querySelectorAll('[data-buddy-model]'));
      function selectModel(name) {
        if (model) model.value = name;
        cards.forEach(function (card) {
          var selected = card.getAttribute('data-buddy-model') === name;
          card.setAttribute('aria-pressed', selected ? 'true' : 'false');
          var state = card.querySelector('.ub-model-state');
          if (state) state.textContent = selected ? 'Selected for planner' : 'Use in planner';
        });
      }
      cards.forEach(function (card) {
        card.addEventListener('click', function () { selectModel(card.getAttribute('data-buddy-model')); });
      });
      if (model) model.addEventListener('change', function () { selectModel(model.value); });
      if (scenario) scenario.addEventListener('change', function () {
        var item = SCENARIOS[scenario.value];
        if (item) selectModel(item.model);
      });
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var item = SCENARIOS[scenario && scenario.value] || SCENARIOS.calculate;
        if (root.UniBuddyBuddyState) root.UniBuddyBuddyState.set('thinking');
        var planned = plan(item.question, { model: model && model.value });
        doc.querySelectorAll('#cascadeLayers [data-layer]').forEach(function (node) {
          var n = Number(node.getAttribute('data-layer'));
          node.classList.toggle('is-used', planned.usedLayers.indexOf(n) !== -1);
          node.classList.toggle('is-stop', n === planned.layer);
        });
        if (result) {
          result.innerHTML = '<strong>Stop at layer ' + planned.layer + ': ' + planned.layerLabel + '.</strong> ' +
            planned.reason + ' Specialist: ' + planned.model + '. Relative resource estimate: ' +
            planned.relativeCost + '. Context budget: ' + planned.maxContextTokens + ' tokens. ' +
            (planned.verifier ? 'Verifier check included. ' : 'No verifier needed. ') +
            'Local preview only: nothing was sent and no AI answer was generated.';
        }
        if (root.UniBuddyBuddyState) root.UniBuddyBuddyState.set(planned.layer === 0 ? 'error' : 'success');
      });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready);
    else ready();
  }
  return { LAYERS: LAYERS, SCENARIOS: SCENARIOS, plan: plan, routeModel: routeModel, init: init, version: 'cascade-preview-2026-12-27.1' };
});
