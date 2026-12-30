// Block 4 increment 1: CSP report-only parity gate (uni131).
// Report-only only: nothing is blocked yet. The enforcing policy waits for
// violation evidence plus a report endpoint, and inline scripts/styles must
// be removed or hashed before 'unsafe-inline' can drop.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(cond, label) { if (cond) pass++; else { fail++; console.log('FAIL', label); } }

function headersCsp(file) {
  const s = fs.readFileSync(path.join(root, file), 'utf8');
  const m = s.match(/Content-Security-Policy-Report-Only:\s*(.+)/);
  ok(!/^\s*Content-Security-Policy:/m.test(s), file + ' has no enforcing CSP yet');
  return m ? m[1].trim() : '';
}
const rootCsp = headersCsp('_headers');
const publicCsp = headersCsp('public/_headers');
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const vHeaders = vercel.headers[0].headers;
const vCsp = (vHeaders.find(h => h.key === 'Content-Security-Policy-Report-Only') || {}).value || '';
ok(!vHeaders.some(h => h.key === 'Content-Security-Policy'), 'vercel.json has no enforcing CSP yet');
ok(rootCsp.length > 0, 'root _headers carries report-only CSP');
ok(rootCsp === publicCsp, 'root and public _headers CSP identical');
ok(rootCsp === vCsp, '_headers and vercel.json CSP identical');

const directives = {};
for (const part of rootCsp.split(';')) {
  const t = part.trim().split(/\s+/);
  if (t[0]) directives[t[0]] = t.slice(1);
}
const expected = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'", 'https://api.crossref.org', 'https://api.openalex.org', 'https://openlibrary.org'],
  'media-src': ["'self'", 'blob:'],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};
for (const [name, values] of Object.entries(expected)) {
  ok(JSON.stringify(directives[name]) === JSON.stringify(values), name + ' exact');
}
ok(!rootCsp.includes("'unsafe-eval'"), 'no unsafe-eval');
ok(!/(^|\s)\*(\s|;|$)/.test(rootCsp), 'no wildcard source');
ok(!rootCsp.includes('http://'), 'no plain-http source');

// connect-src must cover every external fetch origin shipped in scholar code.
for (const f of ['assets/scholar.js', 'assets/citations.js', 'assets/buddy-scholar-tools.js']) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of s.matchAll(/https:\/\/(api\.crossref\.org|api\.openalex\.org|openlibrary\.org)/g)) {
    ok(directives['connect-src'].includes('https://' + m[1]), f + ' origin ' + m[1] + ' allowed');
  }
}
console.log(`block4-csp ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
