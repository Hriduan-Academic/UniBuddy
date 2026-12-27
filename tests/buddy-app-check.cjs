const fs=require('fs'),assert=require('assert');
const root=fs.readFileSync('ai.html','utf8'),pub=fs.readFileSync('public/ai.html','utf8');
assert.strictEqual(root,pub,'root/public ai.html identical');
for(const m of ['ub-buddy-context','buddyModelPicker','buddySettings','buddyShortcuts','Study board','Tasks and reminders','Projects and folders','Memory off by default','Citations on','Course files · own university','data-quick-tab','data-toggle-context','data-close-rail','ub-rail-scrim','Buddy’s choice','ub-buddy-intro','Chat not connected yet','Nothing you type here is sent','buddy-app-v4'])
  assert(root.includes(m),'missing '+m);
for(const gone of ['promptSearch','data-prompt-tab','Deep research · preview','Web search · preview','Create image · preview','Read aloud · preview'])
  assert(!root.includes(gone),'clutter should be removed: '+gone);
for(const bad of ['ChatGPT','chatgpt','angel','devil']) assert(!root.includes(bad),'banned/competitor '+bad);
const ids=[...root.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
assert.strictEqual(new Set(ids).size,ids.length,'duplicate ids');
const css=fs.readFileSync('assets/buddy-workspace.css','utf8');
assert.strictEqual(css,fs.readFileSync('public/assets/buddy-workspace.css','utf8'));
assert.strictEqual((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'css braces');
for(const m of ['--buddy-ink:#ffffff','--buddy-muted:#d8d6ea','html[data-theme="dark"] .ub-dialog','.ub-quick-actions','.ub-buddy-shell.context-hidden','body:has(.ub-buddy-page) .floating-ai','@media(max-width:1100px)','translateX(-106%)','.ub-buddy-thread .ai-bubble.buddy','color:var(--buddy-ink)','@media(max-width:640px)']) assert(css.includes(m),'missing css '+m);
const js=fs.readFileSync('assets/buddy-app.js','utf8');
assert.strictEqual(js,fs.readFileSync('public/assets/buddy-app.js','utf8'));
assert(!/fetch\(|XMLHttpRequest/.test(js),'preview JS must not send');
for(const m of ['setRail','data-close-rail','Escape','innerWidth<=1100']) assert(js.includes(m),'missing js '+m);
console.log('buddy-app-check PASS');
