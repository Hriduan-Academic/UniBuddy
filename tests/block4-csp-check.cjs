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
  'script-src': ["'self'"],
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
// uni135: no inline scripts or inline event handlers remain in shipped pages,
// so script-src dropped 'unsafe-inline'. Inline style attributes remain, so
// style-src keeps it until they move to classes.
for (const pre of ['', 'public/']) {
  for (const name of fs.readdirSync(path.join(root, pre || '.')).filter(n => n.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, pre + name), 'utf8');
    ok(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(html), pre + name + ' no inline script');
    ok(!/\son(click|load|submit|change|input)=/.test(html), pre + name + ' no inline handler');
  }
  const sec = fs.readFileSync(path.join(root, pre + '.well-known/security.txt'), 'utf8');
  ok(sec.includes('Contact: https://unibuddy-bd.vercel.app/security'), pre + 'security.txt contact URL');
  ok(!/Contact:.*@/.test(sec), pre + 'security.txt no invented email');
  ok(/^Expires: /m.test(sec) && /^Canonical: /m.test(sec), pre + 'security.txt expires canonical');
}
const buildSrc = fs.readFileSync(path.join(root, 'scripts/build-site.cjs'), 'utf8');
ok(buildSrc.includes('Content-Security-Policy-Report-Only'), 'build generator keeps CSP in _headers and vercel.json');
ok(buildSrc.includes("script-src 'self';"), 'build generator CSP script-src self only');
const scholar = fs.readFileSync(path.join(root, 'assets/scholar.js'), 'utf8');
ok(scholar.includes('safeHttps'), 'scholar https-only href guard');
ok(!scholar.includes('href="${esc(r.url)}"') && !scholar.includes('href="${esc(r.pdf)}"'), 'scholar no unvalidated href');
console.log(`block4-csp ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
