
(()=>{'use strict';const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function toast(m){const t=document.createElement('div');t.className='ubm-toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)}
const DATA=[
 {id:'direct',folder:'Direct',name:'Sample Classmate',role:'Student · Your university',unread:2,msgs:[['them','Assalamualaikum, did you finish the lab report outline?'],['own','Almost. I will share the topic list in our Study Circle.'],['them','Thank you. Please pin the deadline message.']]},
 {id:'circle',folder:'Study Circles',name:'Sample Study Circle',role:'Small private group',unread:5,msgs:[['them','Revision plan for Final is ready.'],['own','I added weak topics and a focus timer plan.'],['them','Poll: Saturday or Sunday for mock test?']]},
 {id:'course',folder:'Course Rooms',name:'Sample Course Room',role:'Discussion · Questions · Files · Notices',unread:0,msgs:[['teacher','Teacher sample: Mid syllabus topics are listed in the course page.'],['them','Question: which chapter is most important for Final?'],['own','Buddy can summarise selected messages with sources.']]},
 {id:'club',folder:'Clubs',name:'Sample Club Space',role:'Announcements · Events · Resources',unread:1,msgs:[['notice','Campus notice sample: club orientation this week.'],['them','Event poll and resources are pinned.']]},
 {id:'notice',folder:'Notices',name:'Campus Notice',role:'Verified announcements',unread:0,msgs:[['notice','Verified notice sample with correction history and expiry date.']]},
 {id:'saved',folder:'Saved Desk',name:'Saved Desk',role:'Notes, links and forwarded material',unread:0,msgs:[['own','Saved sample: UniScholar paper, citation and course file link.']]},
 {id:'requests',folder:'Requests',name:'Message Requests',role:'Unknown people wait here',unread:1,msgs:[['them','Request sample. Accept, restrict, block or report before replying.']]},
 {id:'archived',folder:'Archived',name:'Archived',role:'Muted and archived conversations',unread:0,msgs:[['them','Archived sample conversation.']]}
];
let folder='All',current=DATA[1];
const folders=['All','Unread','Direct','Study Circles','Course Rooms','Clubs','Notices','Saved Desk','Requests','Archived'];
function renderFolders(){const root=$('ubmFolders');root.replaceChildren();
 folders.forEach(f=>{const b=document.createElement('button');b.className='ubm-folder';b.textContent=f;b.setAttribute('aria-selected',f===folder);
  b.onclick=()=>{folder=f;renderFolders();renderList()};root.append(b)})}
function visible(){const q=$('ubmSearch').value.toLowerCase();
 return DATA.filter(c=>(folder==='All'||folder==='Unread'?c.unread>0:c.folder===folder||(folder==='Saved Desk'&&c.id==='saved'))
  &&(c.name+' '+c.role+' '+c.msgs.map(m=>m[1]).join(' ')).toLowerCase().includes(q))}
function renderList(){const root=$('ubmList');root.replaceChildren();const list=visible();
 if(!list.length)root.innerHTML='<p style="text-align:center;padding:24px">No sample conversations match.</p>';
 list.forEach(c=>{const b=document.createElement('button');b.className='ubm-conv';b.setAttribute('aria-selected',c===current);
  b.innerHTML=`<span class="ubm-avatar">${c.name.split(' ').map(w=>w[0]).slice(0,2).join('')}</span><span><strong></strong><small></small></span>${c.unread?`<span class="ubm-badge">${c.unread}</span>`:''}`;
  b.querySelector('strong').textContent=c.name;b.querySelector('small').textContent=c.msgs.at(-1)[1];
  b.onclick=()=>{current=c;c.unread=0;renderList();renderThread()};root.append(b)})}
function renderThread(){$('ubmTitle').textContent=current.name;$('ubmRole').textContent=current.role+' · Sample data · Messaging is not connected yet';
 const root=$('ubmThread');root.replaceChildren();
 current.msgs.forEach(([kind,text],i)=>{const d=document.createElement('div');d.className='ubm-msg '+(kind==='own'?'own':kind);
  d.innerHTML=`<small>${kind==='own'?'You':kind==='teacher'?'Teacher sample':kind==='notice'?'Verified notice sample':'Sample member'}</small><span></span>
  <div class="ubm-actions"><button class="ubm-btn ubm-react" type="button">Helpful</button><button class="ubm-btn ubm-save" type="button">Save</button><button class="ubm-btn ubm-pin" type="button">Pin</button></div>`;
  d.querySelector('span').textContent=text;root.append(d)});
 const poll=document.createElement('div');poll.className='ubm-msg ubm-poll';
 poll.innerHTML='<small>Sample poll · nothing is sent</small><strong>Mock test day?</strong>';
 ['Saturday','Sunday'].forEach((o,i)=>{const b=document.createElement('button');const votes=store.get('ubm-poll',{});b.textContent=`${o} · ${votes[o]||0} local votes`;
  b.onclick=()=>{const v=store.get('ubm-poll',{});v[o]=(v[o]||0)+1;store.set('ubm-poll',v);renderThread();toast('Sample vote saved on this device. Nothing was sent.')};poll.append(b)});
 root.append(poll);
 root.querySelectorAll('.ubm-react').forEach(b=>b.onclick=()=>toast('Sample reaction only. Nothing was sent.'));
 root.querySelectorAll('.ubm-save').forEach(b=>b.onclick=()=>toast('Saved to Saved Desk on this device.'));
 root.querySelectorAll('.ubm-pin').forEach(b=>b.onclick=()=>toast('Pinned in this sample conversation.'));}
$('ubmSearch').addEventListener('input',renderList);
const draft=$('ubmDraft');draft.value=store.get('ubm-draft','');
draft.addEventListener('input',()=>store.set('ubm-draft',draft.value));
document.querySelectorAll('[data-ubm-action]').forEach(b=>b.addEventListener('click',()=>toast(b.dataset.ubmAction+' is designed here. Messaging is not connected yet, nothing was sent.')));
document.addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('ubmSearch').focus()}
 if(!typing&&e.key==='/'){e.preventDefault();$('ubmSearch').focus()}
 if(e.key==='Escape')document.activeElement.blur()});
renderFolders();renderList();renderThread();
})();
