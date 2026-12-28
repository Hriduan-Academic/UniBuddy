// Mobile chrome regression: icon set + hide-on-down/show-on-up logic markers.
// Behavioural evidence is captured separately with Playwright phone viewports.
const fs = require('node:fs');
const assert = require('node:assert');
const js = fs.readFileSync('assets/site-ui.js', 'utf8');
const css = fs.readFileSync('assets/site-polish.css', 'utf8');
let n = 0;
const ok = (cond, name) => { assert.ok(cond, name); n++; };
// Top bar set: menu (existing toggle), wordmark, create, search, messages+badge
ok(js.includes("create.href = 'upload'"), 'create links to upload preview');
ok(js.includes("badge.textContent = '3'"), 'preview badge');
ok(js.includes('sample badge'), 'badge honestly labelled sample');
ok(css.includes('.header-inner .menu-toggle{order:1'), 'menu left');
ok(css.includes('.header-inner .brand{order:2'), 'wordmark after menu');
ok(css.includes('.header-actions{order:3'), 'actions right');
// Bottom bar set keeps Buddy + Creator reachable on phone
for (const route of ["'./', 'Home'", "'courses', 'Courses'", "'ai', 'Buddy'", "'scholar', 'Scholar'", "'earn', 'Creator'", "'profile', 'Account'"])
  ok(js.includes(route), `bottom route ${route}`);
ok(js.includes('aria-current'), 'active state');
// Scroll logic: top always visible, down hides past threshold, up shows
ok(js.includes('y <= 8'), 'visible at page top');
ok(js.includes('y - anchorY >= 56 && y > 160'), 'hide on downward scroll');
ok(js.includes('extremeY - y >= 24'), 'show on upward scroll');
ok(js.includes('lockedShown()'), 'never hide while menu open or keyboard/text focus');
ok(js.includes('scheduleRetry(dwellLeft)'), 'dwell direction change never dropped');
ok(js.includes('clampedY'), 'overscroll clamped');
ok(js.includes("addEventListener('scrollend'"), 'scrollend re-evaluates');
ok(js.includes('visualViewport'), 'browser chrome resize handled');
ok(js.includes("matches(':focus-visible')"), 'touch focus does not lock chrome');
ok(css.includes('translateY(calc(-100%'), 'top bar slides away');
ok(css.includes('translateY(calc(100%'), 'bottom bar slides away');
ok(css.includes('html.ub-chrome-hidden .floating-ai'), 'floating Buddy follows chrome');
ok(/@media\(prefers-reduced-motion:reduce\)\{\s*\.site-header/.test(css), 'reduced motion');
ok(css.includes('@media(max-width:430px)'), 'small phone sizing, no clipping');
console.log(`mobile-chrome: ${n}/${n} checks passed`);
// Founder 2026-12-28 15:21: Scholar immediately right of Buddy on mobile control bar; desktop floating Buddy unchanged
const uiJs=require('node:fs').readFileSync('assets/site-ui.js','utf8');
const buddyAt=uiJs.indexOf("['ai', 'Buddy'"),scholarAt=uiJs.indexOf("['scholar', 'Scholar'");
if(!(buddyAt>-1&&scholarAt>buddyAt))throw new Error('Scholar right of Buddy order');
console.log('mobile control bar order Buddy then Scholar pinned');
