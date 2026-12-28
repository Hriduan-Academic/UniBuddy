
(()=>{'use strict';const $=id=>document.getElementById(id);
function toast(m){const t=document.createElement('div');t.className='uvu-toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)}
const POSTS=[
 {tab:'Global',name:'Sample Senior',badge:'Signal · Alumni mentor sample',text:'Final revision tips: solve previous questions first, then revise weak chapters with your Study Circle.',tag:'#ExamReady'},
 {tab:'My university',name:'Sample Course Room',badge:'Signal · Course question sample',text:'Question Board sample: which formula sheet helped you most before Mid?',tag:'#CourseHelp'},
 {tab:'Clubs',name:'Sample Club',badge:'Signal · Club event sample',text:'Club orientation, project showcase and new member welcome this week.',tag:'#CampusLife'},
 {tab:'Waves',name:'Sample Creator',badge:'Wave · Long lesson sample',text:'New lesson outline: one topic, clear chapters, captions and citations.',tag:'#LearnTogether'},
 {tab:'For you',name:'Sample Student',badge:'Signal · Study circle sample',text:'Our circle finished the mock test and shared a calm revision plan.',tag:'#StudyCircle'}];
let tab='For you';
function render(){const root=$('uvuFeed');root.replaceChildren();
 POSTS.filter(p=>tab==='For you'||p.tab===tab).forEach(p=>{const el=document.createElement('article');el.className='uvu-card';
  el.innerHTML=`<p class="uvu-sub">Why here: helpful in your degree and followed spaces</p><span class="uvu-badge">${p.badge}</span><span class="uvu-badge">${p.tag}</span><h3></h3><p></p>
  <div class="uvu-actions"><button class="uvu-btn uvu-like" type="button">Helpful · 0</button><button class="uvu-btn" data-act="Comments" type="button">Comments</button><button class="uvu-btn" data-act="Share" type="button">Share</button><button class="uvu-btn" data-act="Save" type="button">Save</button><button class="uvu-btn" data-act="Report" type="button">Report</button><button class="uvu-btn uvu-hide" type="button">Not interested</button></div>`;
  el.querySelector('h3').textContent=p.name;el.querySelector('p').textContent=p.text;root.append(el)});
 if(!root.children.length)root.innerHTML='<div class="uvu-card" style="text-align:center"><h3>Nothing here yet</h3><p>Sample Signals will appear after accounts connect.</p></div>';
 root.querySelectorAll('.uvu-like').forEach(b=>{let n=0;b.onclick=()=>{n++;b.textContent='Helpful · '+n;toast('Sample reaction only. Nothing was sent.')}});
 root.querySelectorAll('.uvu-hide').forEach(b=>b.onclick=()=>{b.closest('article').remove();toast('Hidden on this device. Feed refresh resets learned interests.')});
 root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>toast(b.dataset.act+' is designed here. UniVerse posting is not connected yet.'));}
document.querySelectorAll('.uvu-tab').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('.uvu-tab').forEach(x=>x.setAttribute('aria-selected',x===b));render()});
document.querySelectorAll('.uvu-story').forEach(b=>b.onclick=()=>toast('Sample Pulse. Pulse opens after verified accounts connect.'));
document.querySelectorAll('.uvu-format').forEach(b=>b.onclick=()=>toast(b.dataset.format+' is designed here. UniVerse posting is not connected yet.'));
document.querySelectorAll('[data-uvu-action]').forEach(b=>b.onclick=()=>toast(b.dataset.uvuAction+' is designed here. UniVerse is not connected yet, nothing was sent.'));
const draft=$('uvuDraft');try{draft.value=localStorage.getItem('uvu-draft')||''}catch{}
draft.addEventListener('input',()=>{try{localStorage.setItem('uvu-draft',draft.value)}catch{}});
render();
})();

// UniVerse plan stage: scope, search, create, audience boundary, shortcuts
(()=>{const aud=document.getElementById('uvuAudience'),bnd=document.getElementById('uvuBoundary'),cf=document.getElementById('uvuCourseFile');
function boundary(){if(!aud||!bnd)return;const g=aud.value==='Global';bnd.textContent=g?'Global Signal: course files are blocked here. Course files stay inside your own university.':'Audience: '+aud.value+'. Course files stay inside your own university.';if(cf)cf.disabled=g;}
if(aud){aud.addEventListener('change',boundary);boundary();}
if(cf)cf.onclick=()=>toast('Course files open only inside your own university course record, never in a Global Signal.');
document.querySelectorAll('[data-scope]').forEach(x=>x.onclick=()=>{document.querySelectorAll('[data-scope]').forEach(y=>y.classList.toggle('primary',y===x));const t=[...document.querySelectorAll('.uvu-tab')].find(y=>y.dataset.tab===x.dataset.scope);if(t)t.click();toast('Scope: '+x.dataset.scope+'. Sample data only.');});
document.querySelectorAll('[data-create]').forEach(x=>x.onclick=()=>{const d=document.getElementById('uvuDraft');if(d){d.focus();d.placeholder='Draft your '+x.dataset.create+' here. Publishing opens after verified accounts and moderation connect.';}toast(x.dataset.create+' draft only. Nothing was sent.');});
const search=document.getElementById('uvuSearch');if(search)search.addEventListener('input',()=>{const q=search.value.toLowerCase();document.querySelectorAll('#uvuFeed article').forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'':'none');});
const rf=document.getElementById('uvuRefresh');if(rf)rf.onclick=()=>{render();toast('Feed refreshed. Learned interests reset on this device.');};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='n'||e.key==='N'){const d=document.getElementById('uvuDraft');if(d)d.focus();}const fm=['Pulse','Sparks','Waves','Signals'];if(['1','2','3','4'].includes(e.key)){const b=document.querySelector('[data-format="'+fm[+e.key-1]+'"]');if(b)b.click();}});
})();

// Uni88 UniVerse series, chapters
(()=>{document.querySelectorAll('[data-spark]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-spark]').forEach(x=>x.classList.toggle('primary',x===b));const n=document.getElementById('uvuSparkNow');if(n)n.textContent=b.dataset.spark+' · Sample Spark, playback not connected.';});
document.querySelectorAll('[data-wave]').forEach(b=>b.onclick=()=>{const n=document.getElementById('uvuWaveNow');if(n)n.textContent=b.dataset.wave+' · Sample Wave, playback not connected.';});})();
