const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=fs.readFileSync('assets/site-polish.css','utf8'),pub=fs.readFileSync('public/assets/site-polish.css','utf8'),idx=fs.readFileSync('index.html','utf8');
ok(css.includes('aspect-ratio:1/1!important'),'round aspect');ok(css===pub,'root public css parity');
ok(idx.includes('cx="12" cy="8"'),'account centred');ok(!idx.includes('cx="10.5"'),'no shifted account');
ok(idx.includes('site-polish.css?v=20261228-round17'),'cache bust');
ok(css.includes('.header-actions .ub-phone-only,.header-actions .ub-top-buddy'),'hidden phone-only preserved');
console.log(`header-round ${n-f}/${n}`);process.exit(f?1:0)
