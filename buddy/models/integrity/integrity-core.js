/* WriteBuddy integrity core — UniBuddy original code.
   Tier 1 on-device base: same knowledge scope as other AI models, limited
   power and effective result. Less accurate, precise, consistent and
   premium than a purpose-built specialist model (Tier 3). Guidance only.
   Safety: similarity is evidence, AI output is a signal, paraphrase locks
   numbers/citations/quotes and must never be sold as detector evasion. */
'use strict';
function words(t) { return (String(t).toLowerCase().match(/[a-z0-9']+/g) || []); }
function lockedTokens(t) {
  return (String(t).match(/10\.\d{4,}\/\S+|\b\d[\d,.]*%|\b\d[\d,.]*\b|\[[0-9,\s–-]+\]|\([^)]*\d{4}[^)]*\)|\"[^\"]+\"/g) || []);
}
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function fingerprints(t) {
  const w = words(t), grams = [], set = new Set();
  for (let i = 0; i + 5 <= w.length; i++) grams.push(hash(w.slice(i, i + 5).join(' ')));
  for (let i = 0; i + 4 <= grams.length; i++) set.add(Math.min(...grams.slice(i, i + 4)));
  if (!set.size) grams.forEach(g => set.add(g));
  return set;
}
function similarity(a, b) {
  const fa = fingerprints(a), fb = fingerprints(b);
  let inter = 0; fa.forEach(h => { if (fb.has(h)) inter++; });
  return inter / Math.max(1, fa.size + fb.size - inter);
}
function aiSignalBand(score) { return score < 35 ? 'low' : score < 65 ? 'mixed' : 'high'; }
const TIERS = [
  { tier: 1, name: 'On-device base', status: 'live',
    note: 'Same knowledge scope, limited power and effective result. Guidance only.' },
  { tier: 2, name: 'UniBuddy enhanced', status: 'planned',
    note: 'Server specialist engines after isolation proof, licence review and calibration.' },
  { tier: 3, name: 'Purpose-built specialist', status: 'future',
    note: 'Trained and calibrated for Bangladeshi academic English; human review and appeal.' }
];
module.exports = { words, lockedTokens, fingerprints, similarity, aiSignalBand, TIERS };
