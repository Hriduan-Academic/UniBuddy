// UniBuddy single source for headline and footer catalogue counts (uni121).
// Update ONLY this file when a catalogue increment lands; the home headline
// stats, the footer campus card and the footer build line all read from here.
// Static HTML keeps the same numbers as a no-JavaScript fallback, and the
// catalogue-totals test fails if the fallback and this file ever disagree.
(() => {
  'use strict';
  const totals = Object.freeze({
    build: 'uni121',
    universities: 14,
    faculties: 75,
    departments: 213,
    programs: 396,
    courses: 14484,
    pending: 115,
    partial: 256
  });
  window.UniBuddy_CATALOGUE_TOTALS = totals;
  const format = value => Number(value).toLocaleString('en-US');
  window.UniBuddy_FORMAT_COUNT = format;
  const apply = () => {
    document.querySelectorAll('[data-ub-count]').forEach(node => {
      const key = node.getAttribute('data-ub-count');
      if (Object.prototype.hasOwnProperty.call(totals, key)) node.textContent = format(totals[key]);
    });
    document.querySelectorAll('[data-ub-build]').forEach(node => {
      node.textContent = totals.build;
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply, { once: true });
  else apply();
})();
