(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let toastEl = null, toastTimer = 0;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'uvu-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.append(toastEl);
    }
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3400);
  }
  const POSTS = [
    { id: 'p1', tab: 'Global', name: 'Sample Senior', badge: 'Signal · Alumni mentor sample', text: 'Final revision tips: solve previous questions first, then revise weak chapters with your Study Circle.', tag: '#ExamReady', why: 'Helpful in your degree and followed spaces' },
    { id: 'p2', tab: 'My university', name: 'Sample Course Room', badge: 'Signal · Course question sample', text: 'Question Board sample: which formula sheet helped you most before Mid?', tag: '#CourseHelp', why: 'From your university course spaces' },
    { id: 'p3', tab: 'Courses', name: 'Sample Degree Space', badge: 'Signal · Degree sample', text: 'Degree roadmap sample: core courses first, then branch electives with advisor notes.', tag: '#DegreePlan', why: 'Matches your degree' },
    { id: 'p4', tab: 'Clubs', name: 'Sample Club', badge: 'Signal · Club event sample', text: 'Club orientation, project showcase and new member welcome this week.', tag: '#CampusLife', why: 'Club space near your interests' },
    { id: 'p5', tab: 'Waves', name: 'Sample Creator', badge: 'Wave · Long lesson sample', text: 'New lesson outline: one topic, clear chapters, captions and citations.', tag: '#LearnTogether', why: 'Long lesson with chapters and citations' },
    { id: 'p6', tab: 'Following', name: 'Sample Mentor', badge: 'Signal · Following sample', text: 'Mentor note sample: keep one page of mistakes after every mock test.', tag: '#Mentoring', why: 'From a space you follow, chronological' },
    { id: 'p7', tab: 'For you', name: 'Sample Student', badge: 'Signal · Study circle sample', text: 'Our circle finished the mock test and shared a calm revision plan.', tag: '#StudyCircle', why: 'Helpful in your degree and followed spaces' }
  ];
  const state = { tab: 'For you', query: '', hidden: new Set(), helpful: new Set(), saved: new Set() };
  const feed = $('uvuFeed');
  const search = $('uvuSearch');

  function postCard(post) {
    const el = document.createElement('article');
    el.className = 'uvu-card uvu-post';
    el.dataset.postId = post.id;
    const why = document.createElement('p');
    why.className = 'uvu-sub uvu-why';
    why.textContent = 'Why here: ' + post.why;
    const badge = document.createElement('span');
    badge.className = 'uvu-badge'; badge.textContent = post.badge;
    const tag = document.createElement('span');
    tag.className = 'uvu-badge'; tag.textContent = post.tag;
    const title = document.createElement('h3'); title.textContent = post.name;
    const body = document.createElement('p');
    body.className = 'uvu-post-text'; body.textContent = post.text;
    const actions = document.createElement('div');
    actions.className = 'uvu-actions';
    const helpful = document.createElement('button');
    helpful.type = 'button'; helpful.className = 'uvu-btn uvu-like';
    const syncHelpful = () => {
      const on = state.helpful.has(post.id);
      helpful.textContent = 'Helpful · ' + (on ? 1 : 0);
      helpful.setAttribute('aria-pressed', String(on));
      helpful.classList.toggle('primary', on);
    };
    helpful.addEventListener('click', () => {
      if (state.helpful.has(post.id)) state.helpful.delete(post.id); else state.helpful.add(post.id);
      syncHelpful();
      toast('Sample reaction only. Nothing was sent.');
    });
    syncHelpful();
    actions.append(helpful);
    ['Comments', 'Share', 'Report'].forEach(label => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'uvu-btn'; b.textContent = label;
      b.addEventListener('click', () => toast(label + ' is designed here. UniVerse posting is not connected yet.'));
      actions.append(b);
    });
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'uvu-btn';
    const syncSave = () => {
      const on = state.saved.has(post.id);
      save.textContent = on ? 'Saved' : 'Save';
      save.setAttribute('aria-pressed', String(on));
      save.classList.toggle('primary', on);
    };
    save.addEventListener('click', () => {
      if (state.saved.has(post.id)) state.saved.delete(post.id); else state.saved.add(post.id);
      syncSave();
      toast(state.saved.has(post.id) ? 'Saved on this device sample only.' : 'Removed from saved sample.');
    });
    syncSave();
    const hide = document.createElement('button');
    hide.type = 'button'; hide.className = 'uvu-btn'; hide.textContent = 'Not interested';
    hide.addEventListener('click', () => {
      state.hidden.add(post.id);
      render();
      toast('Hidden on this device. Refresh feed brings sample Signals back.');
    });
    actions.append(save, hide);
    el.append(why, badge, tag, title, body, actions);
    return el;
  }

  function render() {
    if (!feed) return;
    const query = state.query.trim().toLocaleLowerCase();
    const list = POSTS.filter(post =>
      !state.hidden.has(post.id) &&
      (state.tab === 'For you' || post.tab === state.tab) &&
      (!query || [post.name, post.badge, post.text, post.tag].join(' ').toLocaleLowerCase().includes(query)));
    feed.replaceChildren();
    const count = document.createElement('p');
    count.className = 'uvu-sub uvu-feed-count';
    count.setAttribute('aria-live', 'polite');
    count.textContent = list.length + (list.length === 1 ? ' sample Signal' : ' sample Signals') + ' · ' + state.tab + (query ? ' · matching “' + state.query.trim() + '”' : '');
    feed.append(count);
    list.forEach(post => feed.append(postCard(post)));
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'uvu-card uvu-empty';
      const h = document.createElement('h3');
      h.textContent = query ? 'No sample Signal matches your search' : 'Nothing here yet';
      const p = document.createElement('p');
      p.textContent = query ? 'Try another word, or clear the search to see this feed again.' : 'Sample Signals will appear after accounts connect.';
      empty.append(h, p);
      if (query) {
        const clear = document.createElement('button');
        clear.type = 'button'; clear.className = 'uvu-btn primary'; clear.textContent = 'Clear search';
        clear.addEventListener('click', () => { state.query = ''; if (search) search.value = ''; render(); });
        empty.append(clear);
      }
      feed.append(empty);
    }
  }

  function selectTab(name, announce) {
    state.tab = name;
    document.querySelectorAll('.uvu-tab').forEach(b =>
      b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    document.querySelectorAll('[data-scope]').forEach(b =>
      b.classList.toggle('primary', b.dataset.scope === name));
    render();
    if (announce) toast('Scope: ' + name + '. Sample data only.');
  }
  document.querySelectorAll('.uvu-tab').forEach(b =>
    b.addEventListener('click', () => selectTab(b.dataset.tab, false)));
  document.querySelectorAll('[data-scope]').forEach(b =>
    b.addEventListener('click', () => selectTab(b.dataset.scope, true)));

  if (search) search.addEventListener('input', () => { state.query = search.value; render(); });

  document.querySelectorAll('.uvu-story').forEach(b =>
    b.addEventListener('click', () => toast('Sample Pulse. Pulse opens after verified accounts connect.')));

  const draft = $('uvuDraft');
  const draftCount = $('uvuDraftCount');
  function syncDraft() {
    if (!draft) return;
    if (draftCount) draftCount.textContent = draft.value.length + ' characters · saved on this device only';
    try { localStorage.setItem('uvu-draft', draft.value); } catch (e) { /* device storage unavailable */ }
  }
  if (draft) {
    try { draft.value = localStorage.getItem('uvu-draft') || ''; } catch (e) { draft.value = ''; }
    draft.addEventListener('input', syncDraft);
    syncDraft();
  }
  const clearDraft = $('uvuClearDraft');
  if (clearDraft) clearDraft.addEventListener('click', () => {
    if (draft) { draft.value = ''; syncDraft(); draft.focus(); }
    toast('Draft cleared on this device.');
  });

  function chooseFormat(format, focusDraft) {
    document.querySelectorAll('.uvu-format').forEach(b => {
      const on = b.dataset.format === format || b.dataset.format === format + 's';
      b.classList.toggle('uvu-format-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (draft) draft.placeholder = 'Draft your ' + format + ' here. Publishing opens after verified accounts and moderation connect.';
    if (focusDraft && draft) draft.focus();
    toast(format + ' draft only. Nothing was sent.');
  }
  document.querySelectorAll('.uvu-format').forEach(b =>
    b.addEventListener('click', () => chooseFormat(b.dataset.format, false)));
  document.querySelectorAll('[data-create]').forEach(b =>
    b.addEventListener('click', () => chooseFormat(b.dataset.create, true)));
  document.querySelectorAll('[data-uvu-action]').forEach(b =>
    b.addEventListener('click', () => {
      if (/Create Signal/.test(b.dataset.uvuAction) && draft) draft.focus();
      toast(b.dataset.uvuAction + ' is designed here. UniVerse is not connected yet, nothing was sent.');
    }));

  const audience = $('uvuAudience'), boundary = $('uvuBoundary'), courseFile = $('uvuCourseFile');
  function syncBoundary() {
    if (!audience || !boundary) return;
    const global = audience.value === 'Global';
    boundary.textContent = global
      ? 'Global Signal: course files are blocked here. Course files stay inside your own university.'
      : 'Audience: ' + audience.value + '. Course files stay inside your own university.';
    if (courseFile) {
      courseFile.disabled = global;
      courseFile.setAttribute('aria-disabled', String(global));
      courseFile.title = global ? 'Course files can never be attached to a Global Signal' : 'Course files open only inside your own university';
    }
  }
  if (audience) { audience.addEventListener('change', syncBoundary); syncBoundary(); }
  if (courseFile) courseFile.addEventListener('click', () =>
    toast('Course files open only inside your own university course record, never in a Global Signal.'));

  const refresh = $('uvuRefresh');
  if (refresh) refresh.addEventListener('click', () => {
    state.hidden.clear();
    render();
    toast('Feed refreshed. Hidden sample Signals are back on this device.');
  });

  function wireChoice(selector, labelId, suffix) {
    const buttons = [...document.querySelectorAll(selector)];
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(x => {
        const on = x === b;
        x.classList.toggle('primary', on);
        x.setAttribute('aria-pressed', String(on));
      });
      const label = $(labelId);
      if (label) label.textContent = b.dataset.spark || b.dataset.wave;
      if (label && suffix) label.textContent += suffix;
    }));
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('primary'))));
  }
  wireChoice('[data-spark]', 'uvuSparkNow', ' · Sample Spark, playback not connected.');
  wireChoice('[data-wave]', 'uvuWaveNow', ' · Sample Wave, playback not connected.');

  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const active = document.activeElement;
    const editing = active && /INPUT|TEXTAREA|SELECT/.test(active.tagName);
    if (event.key === 'Escape') {
      if (search && document.activeElement === search && search.value) {
        search.value = ''; state.query = ''; render();
      } else if (active && active.blur) active.blur();
      return;
    }
    if (editing) return;
    if (event.key === 'n' || event.key === 'N') { if (draft) draft.focus(); return; }
    const formats = ['Pulse', 'Sparks', 'Waves', 'Signals'];
    if (['1', '2', '3', '4'].includes(event.key)) chooseFormat(formats[Number(event.key) - 1], false);
  });

  render();
})();
