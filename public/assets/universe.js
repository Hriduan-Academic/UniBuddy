
(()=>{'use strict';const $=id=>document.getElementById(id);
function toast(m){const t=document.createElement('div');t.className='uvu-toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)}
const POSTS=[
 {tab:'Global',name:'Sample Senior',badge:'Echo · Alumni mentor sample',text:'Final revision tips: solve previous questions first, then revise weak chapters with your Study Circle.',tag:'#ExamReady'},
 {tab:'Courses',name:'Sample Course Room',badge:'Echo · Course question sample',text:'Question Board sample: which formula sheet helped you most before Mid?',tag:'#CourseHelp'},
 {tab:'Clubs',name:'Sample Club',badge:'Frame · Club event sample',text:'Club orientation, project showcase and new member welcome this week.',tag:'#CampusLife'},
 {tab:'Waves',name:'Sample Creator',badge:'Wave · Long lesson sample',text:'New lesson outline: one topic, clear chapters, captions and citations.',tag:'#LearnTogether'},
 {tab:'For you',name:'Sample Student',badge:'Echo · Study circle sample',text:'Our circle finished the mock test and shared a calm revision plan.',tag:'#StudyCircle'}];
let tab='For you';
function render(){const root=$('uvuFeed');root.replaceChildren();
 POSTS.filter(p=>tab==='For you'||p.tab===tab).forEach(p=>{const el=document.createElement('article');el.className='uvu-card';
  el.innerHTML=`<span class="uvu-badge">${p.badge}</span><span class="uvu-badge">${p.tag}</span><h3></h3><p></p>
  <div class="uvu-actions"><button class="uvu-btn uvu-like" type="button">Helpful · 0</button><button class="uvu-btn" data-act="Comments" type="button">Comments</button><button class="uvu-btn" data-act="Share" type="button">Share</button><button class="uvu-btn" data-act="Save" type="button">Save</button><button class="uvu-btn" data-act="Report" type="button">Report</button></div>`;
  el.querySelector('h3').textContent=p.name;el.querySelector('p').textContent=p.text;root.append(el)});
 if(!root.children.length)root.innerHTML='<div class="uvu-card" style="text-align:center"><h3>Nothing here yet</h3><p>Sample Echoes and Frames will appear after accounts connect.</p></div>';
 root.querySelectorAll('.uvu-like').forEach(b=>{let n=0;b.onclick=()=>{n++;b.textContent='Helpful · '+n;toast('Sample reaction only. Nothing was sent.')}});
 root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>toast(b.dataset.act+' is designed here. UniVerse posting is not connected yet.'));}
document.querySelectorAll('.uvu-tab').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('.uvu-tab').forEach(x=>x.setAttribute('aria-selected',x===b));render()});
document.querySelectorAll('.uvu-story').forEach(b=>b.onclick=()=>toast('Sample Pulse. Pulse opens after verified accounts connect.'));
document.querySelectorAll('.uvu-format').forEach(b=>b.onclick=()=>toast(b.dataset.format+' is designed here. UniVerse posting is not connected yet.'));
document.querySelectorAll('[data-uvu-action]').forEach(b=>b.onclick=()=>toast(b.dataset.uvuAction+' is designed here. UniVerse is not connected yet, nothing was sent.'));
const draft=$('uvuDraft');try{draft.value=localStorage.getItem('uvu-draft')||''}catch{}
draft.addEventListener('input',()=>{try{localStorage.setItem('uvu-draft',draft.value)}catch{}});
render();
})();
