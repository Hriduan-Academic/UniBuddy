(() => {
  'use strict';
  const bindPreview = (id, messageId, message) => {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const status = document.getElementById(messageId);
      if (status) status.textContent = message;
    });
  };
  bindPreview('uploadPreview', 'uploadMsg', 'Preview only: uploads are not connected. Nothing was stored or sent.');
  bindPreview('authorityPreview', 'authorityMsg', 'Preview only: verification requests are not connected. Nothing was sent.');
  bindPreview('reportPreview', 'reportMsg', 'Preview only: reports are not connected to a moderation queue. Nothing was sent.');

  document.querySelectorAll('.ai-suggest').forEach(button => button.addEventListener('click', () => {
    location.href = `courses.html?q=${encodeURIComponent(button.textContent.replace('Find ', '').replace('Show ', '').trim())}`;
  }));

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const nodes = [...document.querySelectorAll('.feature-card,.course-card,.panel')];
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    }), { threshold: .05 });
    nodes.forEach(node => { node.classList.add('reveal-target'); observer.observe(node); });
  }

  const facultySearch = document.getElementById('facultySearch');
  facultySearch?.addEventListener('input', () => {
    const query = facultySearch.value.toLocaleLowerCase();
    document.querySelectorAll('#facultyList .course-card').forEach(card => { card.hidden = !card.textContent.toLocaleLowerCase().includes(query); });
  });

  const aiForm = document.getElementById('aiPreview');
  const aiChat = document.getElementById('aiChat');
  const catalog = window.UniBuddy_CATALOGUE;
  function localAnswer(question) {
    if (window.BuddyCore) return window.BuddyCore.answer(question, catalog).text;
    return 'This preview has no connected AI provider or approved private-document retrieval. Try a course code to search the included sample catalogue.';
  }
  aiForm?.addEventListener('submit', event => {
    event.preventDefault();
    const input = aiForm.querySelector('input'); const question = input?.value.trim();
    if (!question || !aiChat) return;
    const user = document.createElement('p'); user.className = 'ai-bubble user'; user.textContent = question;
    const answer = document.createElement('p'); answer.className = 'ai-bubble buddy'; answer.textContent = localAnswer(question);
    aiChat.append(user, answer); input.value = ''; answer.scrollIntoView({ block: 'nearest' });
  });
})();

/* Buddy realtime state GIF manager.
   Only motion on the floating button is the GIF itself; no CSS effects.
   Drive it from any AI operation:
     UniBuddyBuddyState.set('thinking')
     window.dispatchEvent(new CustomEvent('unibuddy:buddy-state',{detail:'thinking'}))
     window.dispatchEvent(new CustomEvent('unibuddy:ai-operation',{detail:{phase:'speaking'}}))
   Register a dedicated GIF per state when available:
     UniBuddyBuddyState.register('listening','assets/brand/buddy-listening.svg')
   Until a state GIF is registered it falls back to the working GIF. */
(function () {
  var WORKING = "url('brand/buddy-icon-v8.svg?v=20261227-smoothfix')";
  var registry = {
    idle: WORKING,
    working: WORKING,
    thinking: "url('brand/buddy-thinking.svg?v=20261227-thinking-gestures')",
    listening: WORKING,
    speaking: WORKING,
    success: WORKING,
    error: WORKING,
    sleeping: WORKING,
    offline: WORKING
  };
  var labels = {
    idle: 'Buddy', working: 'Buddy is working', thinking: 'Buddy is thinking',
    listening: 'Buddy is listening', speaking: 'Buddy is speaking',
    success: 'Buddy finished', error: 'Buddy needs attention',
    sleeping: 'Buddy is resting', offline: 'Buddy is offline'
  };
  var current = 'idle';
  var returnTimer = null;
  function apply(state) {
    if (!registry[state]) state = 'idle';
    current = state;
    document.documentElement.dataset.buddyState = state;
    document.documentElement.style.setProperty('--buddy-gif', registry[state]);
    document.querySelectorAll('.floating-ai').forEach(function (el) {
      el.dataset.buddyState = state;
      el.setAttribute('aria-label', labels[state] + ' (preview, not connected to AI)');
    });
  }
  function set(state, options) {
    options = options || {};
    if (returnTimer) { clearTimeout(returnTimer); returnTimer = null; }
    apply(state);
    var autoReturn = options.autoReturnMs != null ? options.autoReturnMs
      : (state === 'success' || state === 'error') ? 2400 : 0;
    if (autoReturn > 0) returnTimer = setTimeout(function () { apply('idle'); }, autoReturn);
    return current;
  }
  function register(state, url) {
    if (!state || !url) return false;
    registry[state] = "url('" + String(url).replace(/^assets\//, '') + "')";
    var img = new Image();
    img.src = url;
    if (current === state) apply(state);
    return true;
  }
  window.UniBuddyBuddyState = {
    set: set,
    get: function () { return current; },
    register: register,
    states: function () { return Object.keys(registry); }
  };
  window.addEventListener('unibuddy:buddy-state', function (e) { set(e.detail); });
  window.addEventListener('unibuddy:ai-operation', function (e) {
    var phase = e.detail && (e.detail.phase || e.detail.state);
    if (phase) set(phase, e.detail);
  });
  window.addEventListener('offline', function () { set('offline'); });
  window.addEventListener('online', function () { if (current === 'offline') set('idle'); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && current === 'idle') apply('sleeping');
    else if (!document.hidden && current === 'sleeping') apply('idle');
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(navigator.onLine === false ? 'offline' : 'idle'); });
  } else {
    apply(navigator.onLine === false ? 'offline' : 'idle');
  }
})();


/* Shared all-in-one efficiency strip, 2026-12-27.
   One source of truth so the bonus message stays consistent across the
   service pages. Home and Ask Buddy already carry full sections, so they
   are skipped. Auth, admin and policy pages are intentionally excluded. */
(function () {
  var pages = ['welcome','library','courses','community','messages','videos','alumni','saved','upload','dashboard','help','transparency','universities','faculties','events','earn','search','profile','settings','academic','course','program','exam-mode','low-data','notifications','shortcuts'];
  function pageName() {
    var last = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
    return last || 'index';
  }
  function addStrip() {
    if (pages.indexOf(pageName()) === -1) return;
    if (document.getElementById('all-in-one') || document.getElementById('ubAllInOneStrip')) return;
    var main = document.querySelector('main');
    var footer = document.querySelector('footer.site-footer, footer');
    if (!main && !footer) return;
    var section = document.createElement('section');
    section.className = 'wrap ub-allinone-strip';
    section.id = 'ubAllInOneStrip';
    section.setAttribute('aria-labelledby', 'ubAllInOneTitle');
    section.innerHTML = '<div><p class="section-kicker">One app, everything</p>' +
      '<h2 id="ubAllInOneTitle">All-in-one saves your data and storage.</h2>' +
      '<p>Courses, library, community, messages, videos, alumni, storage and Buddy are designed around one account and one file index. When connected, one upload can serve the library, Buddy citations, community and search instead of copies in many apps.</p></div>' +
      '<nav aria-label="All-in-one shortcuts"><a href="ai.html#buddy-cascade">Buddy Cascade</a><a href="library.html">Library</a><a href="courses.html">Courses</a></nav>';
    if (main) main.appendChild(section);
    else footer.parentNode.insertBefore(section, footer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addStrip);
  else addStrip();
})();
