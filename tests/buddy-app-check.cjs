const fs=require('fs'),assert=require('assert');
const root=fs.readFileSync('ai.html','utf8'),pub=fs.readFileSync('public/ai.html','utf8');
assert.strictEqual(root,pub,'root/public ai.html identical');
for(const m of ['ub-buddy-context','buddyModelPicker','data-prompt-tab','promptSearch','buddySettings','buddyShortcuts','Deep research','Study board','Tasks and reminders','Projects and folders','Memory off by default','data-quick-tab','data-toggle-context','Buddy’s choice','ub-buddy-intro','Chat not connected yet','Nothing you type here is sent'])
  assert(root.includes(m),'missing '+m);
for(const bad of ['ChatGPT','chatgpt','angel','devil']) assert(!root.includes(bad),'banned/competitor '+bad);
const ids=[...root.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
assert.strictEqual(new Set(ids).size,ids.length,'duplicate ids');
const css=fs.readFileSync('assets/buddy-workspace.css','utf8');
assert.strictEqual(css,fs.readFileSync('public/assets/buddy-workspace.css','utf8'));
assert.strictEqual((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'css braces');
for(const m of ['--buddy-ink:#f7f6ff','--buddy-muted:#cfcde0','html[data-theme="dark"] .ub-dialog','.ub-quick-actions','.ub-buddy-shell.context-hidden','body:has(.ub-buddy-page) .floating-ai']) assert(css.includes(m),'missing css '+m);
const js=fs.readFileSync('assets/buddy-app.js','utf8');
assert.strictEqual(js,fs.readFileSync('public/assets/buddy-app.js','utf8'));
assert(!/fetch\(|XMLHttpRequest/.test(js),'preview JS must not send');
console.log('buddy-app-check PASS');
