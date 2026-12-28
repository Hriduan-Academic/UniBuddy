'use strict';
/* Canonical preview user-context model (founder order 2026-12-28).
   One model drives every relevant page: university, faculty, department,
   degree program, role, scope. Preview selection only: accounts are not
   connected, no real personal data, nothing is sent. Catalogue data is
   the single source; unknown data stays authority-verification pending. */
(() => {
  const KEY = 'ub-preview-context';
  const unis = window.UniBuddy_UNIVERSITIES || [];
  const cat = window.UniBuddy_CATALOGUE;
  const uniId = u => u.isolation?.university_id || u.database_section || '';
  const fname = f => typeof f.faculty === 'string' ? f.faculty : (f.faculty?.name || f.name || 'Faculty');
  // Normalise every university into faculties -> departments -> programs
  const model = unis.map(u => {
    const id = uniId(u);
    let faculties = [];
    if (id === 'aiub' && cat) {
      faculties = cat.faculties.map(f => ({
        name: fname(f),
        departments: (f.departments || []).map(d => ({ name: d.name || d, programs: [] })),
        programs: (f.programs || []).map(p => p.name)
      }));
      if (!faculties.some(f => f.departments.length)) faculties.forEach(f => { f.departments = [{ name: 'Department mapping pending', programs: [] }]; });
    } else {
      faculties = (u.faculties || []).map(f => ({
        name: f.name,
        departments: (f.departments || []).map(d => ({ name: d.name, programs: (d.programs || []).map(p => p.name) })),
        programs: (f.programs || []).map(p => p.name)
      }));
    }
    return { id, name: u.name, faculties };
  }).filter(u => u.id);
  if (!model.length) return;
  const defaults = { universityId: model[0].id, faculty: '', department: '', degree: '', role: 'student', scope: 'university', plan: 'free' };
  let ctx = { ...defaults };
  try { ctx = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* preview only */ }
  const uni = () => model.find(u => u.id === ctx.universityId) || model[0];
  const fac = () => uni().faculties.find(f => f.name === ctx.faculty) || uni().faculties[0];
  const dept = () => fac()?.departments.find(d => d.name === ctx.department) || fac()?.departments[0];
  const degrees = () => {
    const d = dept();
    const list = [...(d?.programs || []), ...(fac()?.programs || [])];
    return [...new Set(list)];
  };
  const roleLabel = { student: 'Student', teacher: 'Teacher / faculty', alumni: 'Alumni', admin: 'Admin (preview)', basic: 'Basic user' };
  const roleSections = {
    student: 'Your courses, Mid and Final library, uploads, community and Buddy, organised for your degree.',
    teacher: 'My Courses, faculty upload lane and class sections for the courses you teach.',
    alumni: 'Alumni warmth, mentoring and career sections, connected to your university.',
    admin: 'Admin structure preview only. No real admin access; MFA and audit required at launch.',
    basic: 'Basic user structure: browse, search and preview sections without a university role yet.'
  };
  // University skin: UniBuddy palette tokens only until official colours are
  // authority-verified. Never invent official university colours.
  const skinPalette = ['#5953c8', '#0e9f8a', '#e85d75', '#e9a13b', '#3e7cb1', '#7c5cbf', '#2a9d8f'];
  const skinFor = u => skinPalette[Math.abs([...u.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % skinPalette.length];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ctx)); } catch { /* preview only */ } }
  function render() {
    const u = uni(), f = fac(), d = dept();
    if (f) ctx.faculty = f.name;
    if (d) ctx.department = d.name;
    const degs = degrees();
    if (!degs.includes(ctx.degree)) ctx.degree = degs[0] || 'Degree list pending official import';
    const values = {
      university: u.name, faculty: ctx.faculty || 'Faculty pending',
      department: ctx.department || 'Department pending', degree: ctx.degree,
      role: roleLabel[ctx.role] || 'Student',
      scope: ctx.scope === 'university' ? 'My university' : ctx.scope,
      roleSection: roleSections[ctx.role] || roleSections.student,
      isolation: `Files, library and Buddy citations stay inside ${u.name} only. Community scope follows your profile and content type.`
    };
    document.querySelectorAll('[data-ub-context]').forEach(el => {
      const v = values[el.dataset.ubContext];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-role-section]').forEach(el => {
      el.hidden = el.dataset.roleSection !== ctx.role;
    });
    document.documentElement.dataset.ubUniversity = u.id;
    document.documentElement.dataset.ubRole = ctx.role;
    document.documentElement.dataset.ubPlan = ctx.plan;
    document.documentElement.style.setProperty('--ub-skin-accent', skinFor(u));
    document.querySelectorAll('[data-plan-section]').forEach(el => { el.hidden = el.dataset.planSection !== ctx.plan; });
    save();
    document.dispatchEvent(new CustomEvent('ub-context-change', { detail: { ...ctx, universityName: u.name } }));
  }
  function options(select, items, value) {
    select.replaceChildren();
    items.forEach(item => {
      const o = document.createElement('option');
      o.value = item.value; o.textContent = item.label; o.selected = item.value === value;
      select.append(o);
    });
  }
  function buildPanel() {
    // Founder 2026-12-28 07:52: no Preview-as section on the homepage.
    const path = location.pathname.replace(/\/index\.html$/, '/');
    if (path === '/' || path.endsWith('/UniBuddy/') || path.endsWith('/UniBuddy')) { render(); return; }
    const main = document.querySelector('main');
    if (!main || document.getElementById('ubContextPanel')) return;
    const panel = document.createElement('section');
    panel.id = 'ubContextPanel';
    panel.className = 'wrap ub-context-panel';
    panel.setAttribute('aria-label', 'Preview context selection');
    panel.innerHTML = `
      <div class="ub-context-head"><strong>Preview as</strong>
      <span>Preview selection only. Accounts are not connected and nothing is sent. Pages transform for the selected university and role.</span></div>
      <div class="ub-context-grid">
        <label>University<select id="ubCtxUniversity"></select></label>
        <label>Faculty<select id="ubCtxFaculty"></select></label>
        <label>Department<select id="ubCtxDepartment"></select></label>
        <label>Degree program<select id="ubCtxDegree"></select></label>
        <label>Role<select id="ubCtxRole">
          <option value="student">Student</option>
          <option value="teacher">Teacher / faculty</option>
          <option value="alumni">Alumni</option><option value="admin">Admin (preview)</option><option value="basic">Basic user</option></select></label>
        <label>Plan layer<select id="ubCtxPlan">
          <option value="free">Free</option>
          <option value="premium">Premium (preview)</option></select></label>
        <label>Community scope<select id="ubCtxScope">
          <option value="university">My university</option>
          <option value="nationwide">Nationwide</option>
          <option value="worldwide">Worldwide</option></select></label>
      </div>
      <p class="ub-context-summary">Showing UniBuddy for <strong data-ub-context="role"></strong> at
      <strong data-ub-context="university"></strong>, <span data-ub-context="faculty"></span>,
      <span data-ub-context="department"></span>, <span data-ub-context="degree"></span>.
      <span data-ub-context="roleSection"></span></p>
      <p class="ub-context-summary" data-ub-context="isolation"></p>
      <div data-role-section="student"><p><strong>Student view:</strong> courses, Mid/Final library, upload, community and Buddy for your degree.</p></div>
      <div data-role-section="teacher" hidden><p><strong>Teacher view:</strong> My Courses, faculty upload lane and class sections.</p></div>
      <div data-role-section="alumni" hidden><p><strong>Alumni view:</strong> mentoring, career and alumni community for your university.</p></div>
      <div data-role-section="admin" hidden><p><strong>Admin view (preview only):</strong> review queues, reports and audit sections. No real admin access; MFA and audit required at launch.</p></div>
      <div data-role-section="basic" hidden><p><strong>Basic user view:</strong> browse universities, courses and help. Verify a university account at launch for library and community.</p></div>
      <div data-plan-section="free"><p><strong>Free plan:</strong> full free core. Nothing essential is degraded.</p></div>
      <div data-plan-section="premium" hidden><p><strong>Premium preview:</strong> extra options shown as preview only. Payments are not connected and no price is live.</p></div>
      <p class="ub-context-summary">University skin: UniBuddy palette for <span data-ub-context="university"></span>. Official colours authority-verification pending, never invented.</p>`;
    main.prepend(panel);
    const $ = id => document.getElementById(id);
    const fill = () => {
      options($('ubCtxUniversity'), model.map(u => ({ value: u.id, label: u.name })), ctx.universityId);
      options($('ubCtxFaculty'), uni().faculties.map(f => ({ value: f.name, label: f.name })), fac()?.name);
      options($('ubCtxDepartment'), (fac()?.departments || []).map(d => ({ value: d.name, label: d.name })), dept()?.name);
      const degs = degrees();
      options($('ubCtxDegree'), degs.length ? degs.map(d => ({ value: d, label: d })) : [{ value: '', label: 'Degree list pending official import' }], ctx.degree);
      $('ubCtxRole').value = ctx.role;
      $('ubCtxScope').value = ctx.scope;
      $('ubCtxPlan').value = ctx.plan;
    };
    fill(); render(); fill();
    $('ubCtxUniversity').addEventListener('change', e => { ctx.universityId = e.target.value; ctx.faculty = ''; ctx.department = ''; ctx.degree = ''; render(); fill(); });
    $('ubCtxFaculty').addEventListener('change', e => { ctx.faculty = e.target.value; ctx.department = ''; ctx.degree = ''; render(); fill(); });
    $('ubCtxDepartment').addEventListener('change', e => { ctx.department = e.target.value; ctx.degree = ''; render(); fill(); });
    $('ubCtxDegree').addEventListener('change', e => { ctx.degree = e.target.value; render(); });
    $('ubCtxRole').addEventListener('change', e => { ctx.role = e.target.value; render(); });
    $('ubCtxScope').addEventListener('change', e => { ctx.scope = e.target.value; render(); });
    $('ubCtxPlan').addEventListener('change', e => { ctx.plan = e.target.value; render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildPanel);
  else buildPanel();
  window.UniBuddyContext = { get: () => ({ ...ctx }), render };
})();
