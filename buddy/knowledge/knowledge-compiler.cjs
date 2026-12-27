// Buddy Knowledge Vault — Knowledge Compiler-inspired, UniBuddy-built.
// Pattern inspiration: GoogleCloudPlatform/knowledge-compiler (Apache-2.0):
// compile sources into a Markdown vault, read a small index first, follow links.
// This is an independent implementation. It is NOT UniBuddy's production brain:
// backend stays disabled until authenticated university-isolation tests pass.
'use strict';
const STOP=new Set('the a an and or of to in for on is are with from by at as be this that it'.split(' '));
const tokenize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu,' ').split(/\s+/).filter(w=>w.length>1&&!STOP.has(w));
function slug(s){return String(s||'note').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,64)||'note'}
function compileDocuments(docs){
  return docs.map((d,i)=>{
    if(!d.universityId) throw new Error('universityId is required: vault notes are never unscoped');
    if(!d.title||!d.body) throw new Error('title and body are required');
    const id=d.id||slug(d.title)+'-'+(i+1);
    return {id,universityId:d.universityId,title:d.title,body:d.body,source:d.source||'synthetic preview note',page:d.page||null,
      course:d.course||null,updatedAt:d.updatedAt||null,expiresAt:d.expiresAt||null,version:d.version||1,
      status:d.status||'approved',rights:d.rights||'synthetic',private:!!d.private,
      links:[...String(d.body).matchAll(/\[\[([a-z0-9-]+)\]\]/gi)].map(m=>m[1].toLowerCase()),
      markdown:`---\nid: ${id}\nuniversity: ${d.universityId}\nsource: ${d.source||'synthetic preview note'}\nversion: ${d.version||1}\n---\n# ${d.title}\n\n${d.body}\n`};
  });
}
function buildIndex(notes,universityId,maxChars=2000){
  const scoped=notes.filter(n=>n.universityId===universityId&&n.status==='approved'&&!n.private);
  let out=`# Knowledge index (${universityId})\nRead this small index first, then open only linked notes.\n`;
  for(const n of scoped){const line=`- [[${n.id}]] ${n.title}${n.course?' · '+n.course:''}\n`; if(out.length+line.length>maxChars)break; out+=line;}
  return {universityId,index:out,approxTokens:Math.ceil(out.length/4),noteCount:scoped.length};
}
function isFresh(n,now=new Date()){return !n.expiresAt||new Date(n.expiresAt)>now}
function searchVault(notes,query,{universityId,limit=5,now=new Date()}={}){
  if(!universityId) throw new Error('universityId is required: search is isolated by university');
  const scoped=notes.filter(n=>n.universityId===universityId&&n.status==='approved'&&!n.private&&n.rights!=='blocked'&&isFresh(n,now));
  const q=[...new Set(tokenize(query))]; if(!q.length)return{universityId,results:[],unknown:true};
  const docs=scoped.map(n=>({n,tokens:tokenize(n.title+' '+n.title+' '+(n.course||'')+' '+n.body)}));
  const avg=docs.reduce((a,d)=>a+d.tokens.length,0)/Math.max(1,docs.length);
  const df={}; q.forEach(t=>df[t]=docs.filter(d=>d.tokens.includes(t)).length);
  const scored=docs.map(({n,tokens})=>{let score=0;for(const t of q){const tf=tokens.filter(x=>x===t).length;if(!tf)continue;
    const idf=Math.log(1+(docs.length-df[t]+0.5)/(df[t]+0.5));score+=idf*(tf*2.2)/(tf+1.2*(0.25+0.75*tokens.length/Math.max(1,avg)));}
    return{n,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
  const results=scored.map(({n,score})=>({id:n.id,title:n.title,score:+score.toFixed(3),
    citation:`[${n.title}${n.page?', p. '+n.page:''}${n.course?', '+n.course:''}]`,source:n.source,links:n.links,
    snippet:n.body.replace(/\[\[[^\]]+\]\]/g,'').slice(0,180)}));
  return{universityId,results,unknown:results.length===0,
    answer:results.length?null:'No verified answer in your university vault yet.'};
}
function lintVault(notes){
  const ids=new Set(notes.map(n=>n.id));const issues=[];
  for(const n of notes){if(!n.universityId)issues.push(n.id+': missing universityId');
    if(n.status==='approved'&&n.private)issues.push(n.id+': private note marked approved');
    for(const l of n.links)if(!ids.has(l))issues.push(n.id+': broken link [['+l+']]');
    if(n.expiresAt&&!isFresh(n))issues.push(n.id+': expired, refresh or retire');}
  return{ok:issues.length===0,issues};
}
function correctFact(note,body,updatedAt){return{...note,body,version:(note.version||1)+1,updatedAt:updatedAt||new Date().toISOString(),
  links:[...String(body).matchAll(/\[\[([a-z0-9-]+)\]\]/gi)].map(m=>m[1].toLowerCase())}}
function sanitizedShare(note){const{private:_p,...rest}=note;return{...rest,body:String(note.body).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[email removed]').replace(/\b\d{2}-\d{5}-\d\b/g,'[student id removed]')}}
const MODEL_ROUTES={code:'DevBuddy',writing:'WriteBuddy',research:'StudyBuddy',general:'Buddy'};
function routeWithVault(notes,query,{universityId,kind='general'}={}){
  const found=searchVault(notes,query,{universityId});
  return{model:MODEL_ROUTES[kind]||'Buddy',layer:found.unknown?3:2,grounded:!found.unknown,
    citations:found.results.map(r=>r.citation),unknown:found.unknown,
    note:found.unknown?'Vault has no verified note: specialist must say unknown or ask for a source.':'Answer from cited vault notes only.'};
}
const TOOL_DESCRIPTORS=[
 {name:'vault_index',description:'Read the small university-scoped index first',readOnly:true},
 {name:'vault_search',description:'BM25 search inside one university vault, cited results',readOnly:true},
 {name:'vault_lint',description:'Check links, expiry and privacy flags',readOnly:true}];
module.exports={compileDocuments,buildIndex,searchVault,lintVault,correctFact,sanitizedShare,routeWithVault,TOOL_DESCRIPTORS,tokenize};
