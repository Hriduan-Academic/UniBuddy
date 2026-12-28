/* Buddy app workspace preview: local UI only. Nothing is sent, no AI answer is generated. */
(function(){
  var shell=document.querySelector('.ub-buddy-shell');
  var scrim=document.querySelector('.ub-rail-scrim');
  var rail=document.querySelector('.ub-buddy-rail');
  var railHome=rail?rail.parentNode:null;
  // Founder 2026-12-28 21:22 uni46: chat side menu must open in
  // its precise place: full-height left drawer above header and
  // control bar. Portal rail+scrim to body at drawer widths so
  // no ancestor transform or overflow can offset it.
  function placeRail(){
    if(!rail)return;
    if(window.innerWidth<=1100){document.body.appendChild(scrim);document.body.appendChild(rail);}
    else if(rail.parentNode!==railHome){railHome.insertBefore(scrim,railHome.firstChild);railHome.insertBefore(rail,scrim.nextSibling);setRail(false);}
  }
  function setRail(open){
    shell.classList.toggle('rail-open',open);
    document.body.classList.toggle('ub-rail-open',open);
    if(scrim)scrim.hidden=!open;
    placeRail();window.addEventListener('resize',placeRail);
  document.querySelectorAll('[data-toggle-rail]').forEach(function(b){b.setAttribute('aria-expanded',open);});
    document.body.style.overflow=open?'hidden':'';
  }
  document.querySelectorAll('[data-toggle-rail]').forEach(function(b){
    if(window.innerWidth<=1100)b.setAttribute('aria-expanded','false');
    b.addEventListener('click',function(){
      if(window.innerWidth<=1100){setRail(!shell.classList.contains('rail-open'));}
      else{shell.classList.toggle('rail-hidden');b.setAttribute('aria-expanded',!shell.classList.contains('rail-hidden'));}
    });});
  document.querySelectorAll('[data-close-rail]').forEach(function(b){b.addEventListener('click',function(){setRail(false);});});
  document.querySelectorAll('.ub-buddy-rail a').forEach(function(a){a.addEventListener('click',function(){setRail(false);});});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setRail(false);});
  document.querySelectorAll('[data-toggle-context]').forEach(function(b){b.addEventListener('click',function(){
    shell.classList.toggle('context-hidden');b.setAttribute('aria-expanded',!shell.classList.contains('context-hidden'));
  });});
  function openDialog(id){var d=document.getElementById(id);if(d&&d.showModal)d.showModal();}
  document.querySelectorAll('[data-open-settings]').forEach(function(b){b.addEventListener('click',function(){openDialog('buddySettings');});});
  document.querySelectorAll('[data-open-shortcuts]').forEach(function(b){b.addEventListener('click',function(){openDialog('buddyShortcuts');});});
  var picker=document.getElementById('buddyModelPicker');
  function selectModel(name){
    if(picker)picker.value=name;
    document.querySelectorAll('[data-buddy-model]').forEach(function(c){
      var on=c.getAttribute('data-buddy-model')===name;c.setAttribute('aria-pressed',on);
      var st=c.querySelector('.ub-model-state');if(st)st.textContent=on?'Selected for planner':'Use in planner';
    });
    var cm=document.getElementById('planningModel');if(cm)cm.value=name;
    var title=document.getElementById('buddy-title');if(title)title.textContent=name;
  }
  if(picker)picker.addEventListener('change',function(){selectModel(picker.value);});
  document.querySelectorAll('[data-buddy-model]').forEach(function(c){c.addEventListener('click',function(){selectModel(c.getAttribute('data-buddy-model'));});});
  var tabs=document.querySelectorAll('[data-prompt-tab]'),search=document.getElementById('promptSearch'),cat='all';
  function filterPrompts(){
    var q=(search&&search.value||'').toLowerCase();
    document.querySelectorAll('.ai-suggest').forEach(function(card){
      var cats=(card.getAttribute('data-prompt-cat')||'').split(' ');
      card.hidden=!((cat==='all'||cats.indexOf(cat)>=0)&&card.textContent.toLowerCase().indexOf(q)>=0);
    });
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){cat=t.getAttribute('data-prompt-tab');
    tabs.forEach(function(x){x.setAttribute('aria-selected',x===t);});filterPrompts();});});
  if(search)search.addEventListener('input',filterPrompts);
  document.querySelectorAll('[data-quick-tab]').forEach(function(chip){chip.setAttribute('aria-pressed',chip.getAttribute('data-quick-tab')==='all');chip.addEventListener('click',function(){
    cat=chip.getAttribute('data-quick-tab');
    document.querySelectorAll('[data-quick-tab]').forEach(function(c){c.setAttribute('aria-pressed',c===chip);});
    filterPrompts();
  });});
  document.querySelectorAll('.ai-suggest').forEach(function(card){card.addEventListener('click',function(){
    selectModel(card.getAttribute('data-prompt-model')||'Buddy');
    var sc=document.getElementById('planningScenario');if(sc)sc.value=card.getAttribute('data-prompt-scenario')||'document';
    var note=document.getElementById('promptPickNote');
    if(note)note.textContent='Loaded "'+card.querySelector('strong').textContent+'" into the planning section below. Nothing was sent.';
    var target=document.getElementById('buddy-planning');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
  });});
  document.querySelectorAll('[data-copy-answer]').forEach(function(b){b.addEventListener('click',function(){
    var text='Open your course, then the Mid folder, then Handwritten. Files stay inside your own university. [Library Mid and Final folders, p. 2]';
    if(navigator.clipboard)navigator.clipboard.writeText(text);
    b.textContent='Copied';
  });});
  var style=document.getElementById('answerStyle'),sStyle=document.getElementById('settingsStyle');
  function syncStyle(v){if(style)style.value=v;if(sStyle)sStyle.value=v;}
  if(style)style.addEventListener('change',function(){syncStyle(style.value);});
  if(sStyle)sStyle.addEventListener('change',function(){syncStyle(sStyle.value);});
  var rm=document.getElementById('reduceMotionToggle'),lt=document.getElementById('largeTextToggle');
  if(rm)rm.addEventListener('change',function(){document.body.classList.toggle('ub-reduce-motion',rm.checked);});
  if(lt)lt.addEventListener('change',function(){document.body.classList.toggle('ub-large-buddy',lt.checked);});
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();var ci=document.querySelector('.ub-composer-field input');if(ci&&!ci.disabled)ci.focus();}
    if((e.ctrlKey||e.metaKey)&&e.key==='/'){e.preventDefault();openDialog('buddyShortcuts');}
  });
})();
