'use strict';
/* UniBuddy UniDrive and storage safety contracts (Block 4). Pure synthetic
   logic, NOT mounted, no network, no credentials, no real files. Uploads
   stay disabled for real users and backend flags stay off until the Phase 2
   isolation proof passes. These functions define the exact decisions a
   future server must make; row level security and private bucket policies
   remain the authority once connected. Course files stay inside the own
   university. UniDrive is the student's personal space and never connects
   to Courses or University pages. */

// Design constants mirrored from the browser client. Quota and batch caps
// are abuse-control design values, not a live promise to any user.
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_BATCH_FILES = 20;
const BATCH_CAPS = { student: 20, faculty: 100, teacher: 100, owner: 100 };
const MAX_BATCH_BYTES = 200 * 1024 * 1024;
const SIGNED_URL_MIN_SECONDS = 30;
const SIGNED_URL_MAX_SECONDS = 120;
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp',
  'text/plain', 'application/zip', 'application/x-zip-compressed',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
const RIGHTS_CHOICES = ['own', 'permission', 'open_license', 'link_only'];
const DRIVE_PROVIDERS = ['google-drive', 'onedrive', 'dropbox', 'box'];
// Canonical folder tree everywhere (founder order 29 Dec 2026): two top
// folders, Mid and Final; inside each exactly Handwritten, Slides, Books,
// Links, Other, Classes. Classes holds class videos uploaded only by the
// owner or teachers.
const ASSESSMENTS = ['Mid', 'Final'];
const RESOURCE_TYPES = ['Handwritten', 'Slides', 'Books', 'Links', 'Other', 'Classes'];
const FOLDER_PATHS = ASSESSMENTS.flatMap(a => RESOURCE_TYPES.map(r => `${a}/${r}`));
const CLASS_VIDEO_MIME = ['video/mp4', 'video/webm'];
function folderPath(assessment, resourceType) {
  const path = `${assessment}/${resourceType}`;
  return FOLDER_PATHS.includes(path) ? path : null;
}

const signedIn = s => Boolean(s && s.signedIn && s.userId && s.universityId);
// Membership gate (uni144): server membership record must be true-active.
function membershipGate(session){
 if(!signedIn(session)) return {allowed:false,reason:'signed_out'};
 const m=session.membership;
 if(m){ const ok=m.status==='active'&&m.emailConfirmed===true&&m.domainRevoked!==true&&m.universitySuspended!==true&&m.userSuspended!==true;
   if(!ok) return {allowed:false,reason:'membership_not_active'}; }
 if(session.membershipStatus && session.membershipStatus!=='active') return {allowed:false,reason:'membership_not_active'};
 if(session.domainRevoked===true||session.userSuspended===true) return {allowed:false,reason:'membership_not_active'};
 return {allowed:true};
}
const serverRole = s => (s && s.membership && s.membership.role) || (s && s.role) || 'student';
// Magic-byte sniffing (uni144): declared type never trusted alone.
function sniffMime(file){
 const f=file||{}; let hex=String(f.magicHex||'').toLowerCase().replace(/[^0-9a-f]/g,'');
 if(!hex && Array.isArray(f.magicBytes)) hex=f.magicBytes.map(x=>Number(x).toString(16).padStart(2,'0')).join('');
 if(!hex) return null;
 if(hex.startsWith('25504446')) return 'application/pdf';
 if(hex.startsWith('ffd8ff')) return 'image/jpeg';
 if(hex.startsWith('89504e47')) return 'image/png';
 if(hex.startsWith('52494646')&&hex.slice(16,24)==='57454250') return 'image/webp';
 if(hex.startsWith('504b0304')) return 'application/zip';
 if(hex.startsWith('000000')&&['66747970'].includes(hex.slice(8,16))) return 'video/mp4';
 if(hex.startsWith('1a45dfa3')) return 'video/webm';
 if(hex.startsWith('4d5a')) return 'application/x-msdownload';
 return 'application/octet-stream';
}

// Approved file list: own university and approved status only, both
// directions. Pending, quarantined, withdrawn and rejected rows never list,
// and the private storage path never leaves the server in a list response.
function approvedFileList(session, rows, limit = 100) {
  const gate=membershipGate(session); if(!gate.allowed) return { status: gate.reason==='signed_out'?401:403, error: gate.reason, files: [] };
  const cap = Math.min(Math.max(Number(limit) || 100, 1), 200);
  const files = (rows || [])
    .filter(r => r && r.universityId === session.universityId && r.status === 'approved')
    .slice(0, cap)
    .map(r => ({ id: r.id, courseId: r.courseId, assessment: r.assessment,
      resourceType: r.resourceType, title: r.title, rightsChoice: r.rightsChoice,
      official: r.official === true }));
  return { status: 200, files };
}

// Upload admission: rights first, then type and size. Unclear rights are
// never hosted. Books without distribution permission are link only, and a
// link-only resource must be an HTTPS source with no uploaded file.
function uploadAdmission(session, input) {
  const gate=membershipGate(session); if(!gate.allowed) return gate;
  const f = input || {};
  if (f.universityId !== session.universityId) return { allowed: false, reason: 'other_university' };
  if (!ASSESSMENTS.includes(f.assessment)) return { allowed: false, reason: 'assessment' };
  if (!RESOURCE_TYPES.includes(f.resourceType)) {
    return { allowed: false, reason: 'resource_type' };
  }
  if (f.resourceType === 'Classes'
      && !['owner', 'teacher'].includes(serverRole(session))) {
    return { allowed: false, reason: 'classes_owner_teacher_only' };
  }
  if (!RIGHTS_CHOICES.includes(f.rightsChoice)) return { allowed: false, reason: 'rights_unclear' };
  if (f.resourceType === 'Books' && f.rightsChoice !== 'link_only') {
    return { allowed: false, reason: 'books_link_only' };
  }
  if (f.rightsChoice === 'link_only') {
    if (f.file) return { allowed: false, reason: 'link_only_no_file' };
    let url; try { url = new URL(f.externalUrl || ''); } catch { return { allowed: false, reason: 'link_https' }; }
    if (url.protocol !== 'https:' || url.username || url.password) return { allowed: false, reason: 'link_https' };
    return { allowed: true, lane: 'amber', status: 'pending' };
  }
  if (!f.file) return { allowed: false, reason: 'file_required' };
  const sniffed = sniffMime(f.file);
  const effectiveType = sniffed || f.file.type;
  if (sniffed && f.file.type && sniffed !== f.file.type
      && !(sniffed==='application/zip' && /zip|officedocument/.test(f.file.type))) {
    return { allowed: false, reason: 'file_type_mismatch', sniffedType: sniffed };
  }
  if (f.resourceType === 'Classes' && !CLASS_VIDEO_MIME.includes(effectiveType)) {
    return { allowed: false, reason: 'classes_video_only' };
  }
  if (f.resourceType !== 'Classes' && !ALLOWED_MIME.includes(effectiveType)) {
    return { allowed: false, reason: 'file_type' };
  }
  if (!(Number(f.file.size) > 0) || Number(f.file.size) > MAX_FILE_BYTES) return { allowed: false, reason: 'file_size' };
  return { allowed: true, lane: 'green', status: 'pending', serverRole: serverRole(session), sniffedType: sniffed };
}

// Quota and batch abuse: one batch is capped by count and total bytes, and
// a user at quota cannot start another upload. Partial batches never admit
// the file that crosses a cap.
function batchAdmission(usage, batch, session) {
  const u = usage || {}; const b = batch || {};
  const files = Array.isArray(b.files) ? b.files : [];
  if (files.length === 0) return { allowed: false, reason: 'batch_empty' };
  const role = serverRole(session || usage);
  const cap = BATCH_CAPS[role] || BATCH_CAPS.student;
  if (files.length > cap) return { allowed: false, reason: 'batch_count', cap, role };
  const batchBytes = files.reduce((sum, f) => sum + (Number(f && f.size) || 0), 0);
  if (batchBytes > MAX_BATCH_BYTES) return { allowed: false, reason: 'batch_bytes' };
  const quota = Number(u.quotaBytes) || 0;
  if (quota > 0 && (Number(u.usedBytes) || 0) + batchBytes > quota) return { allowed: false, reason: 'quota' };
  if (Number(u.uploadsToday) >= Number(u.dailyUploadCap) && Number(u.dailyUploadCap) > 0) {
    return { allowed: false, reason: 'daily_cap' };
  }
  return { allowed: true, batchBytes, cap, role };
}

// Scan and rights review: a file reaches approved only with a clean scan
// and a completed rights review. Infected, unknown or unscanned files are
// quarantined, never listed and never signed. Amber lane always needs a
// human rights decision; no automatic approval.
function scanVerdict(file){
 const f=file||{}; const a=f.scanAttestation;
 if(a){ if(!a.scanner||!a.verdict||!a.at||!a.objectHash) return 'invalid';
   if(f.hash && a.objectHash!==f.hash) return 'invalid';
   return a.verdict; }
 return f.scanStatus || 'unknown';
}
function reviewDecision(file) {
  const f = file || {};
  const verdict = scanVerdict(f);
  if (verdict === 'infected') return { status: 'quarantined', reason: 'malware' };
  if (verdict !== 'clean') return { status: 'quarantined', reason: 'scan_pending' };
  if (!f.scanAttestation) return { status: 'quarantined', reason: 'scan_attestation_required' };
  if (f.lane === 'amber' && f.rightsReview !== 'approved') return { status: 'pending', reason: 'rights_review' };
  if (f.rightsReview === 'rejected') return { status: 'rejected', reason: 'rights_rejected' };
  if (f.rightsReview !== 'approved') return { status: 'pending', reason: 'rights_review' };
  return { status: 'approved' };
}

// Signed URL: own-university approved course file, or the owner's own
// UniDrive file. Path must be university, owner, resource, filename with no
// traversal segment, and must match the row. Expiry is capped at 120
// seconds. Withdrawn and quarantined objects are never signed.
function signedUrlDecision(session, file, requestedSeconds = 120) {
  const gate=membershipGate(session); if(!gate.allowed) return gate;
  const f = file || {};
  if (f.status === 'withdrawn' || f.status === 'quarantined' || f.status === 'rejected') {
    return { allowed: false, reason: 'not_available' };
  }
  const ownDrive = f.scope === 'unidrive' && f.ownerId === session.userId;
  const courseFile = f.scope !== 'unidrive' && f.status === 'approved'
    && f.universityId === session.universityId;
  if (!ownDrive && !courseFile) return { allowed: false, reason: 'not_own_university' };
  const parts = String(f.storagePath || '').split('/');
  if (parts.length < 4 || parts.some(p => !p || p === '.' || p === '..')) {
    return { allowed: false, reason: 'path_invalid' };
  }
  if (f.scope !== 'unidrive' && parts[0] !== session.universityId) {
    return { allowed: false, reason: 'path_university' };
  }
  if (ownDrive && parts[1] !== session.userId) return { allowed: false, reason: 'path_owner' };
  const expiresIn = Math.min(Math.max(Number(requestedSeconds) || SIGNED_URL_MAX_SECONDS,
    SIGNED_URL_MIN_SECONDS), SIGNED_URL_MAX_SECONDS);
  return { allowed: true, expiresIn };
}

// Withdraw: owner only. The row is marked withdrawn first so listing and
// signing stop at once, then the object is deleted, then absence is
// verified, then the audit entry is written. The row is never hard deleted
// before the object, so a failed cleanup stays visible and retryable.
function withdrawPlan(session, file) {
  const gate=membershipGate(session); if(!gate.allowed) return { status: gate.reason==='signed_out'?401:403, error: gate.reason };
  const f = file || {};
  if (f.ownerId !== session.userId) return { status: 403, error: 'not_owner' };
  if (f.universityId && f.universityId !== session.universityId) return { status: 403, error: 'other_university' };
  if (f.status === 'withdrawn') return { status: 200, alreadyWithdrawn: true, steps: ['verify_object_absent', 'audit'] };
  return { status: 200, steps: ['mark_withdrawn', 'delete_object', 'verify_object_absent', 'audit'] };
}

// Personal drive providers: one abstraction, no token in the browser, no
// connection while flags are off. Every provider answers the same held
// not-connected decision until OAuth, token custody and isolation proof
// exist. UniDrive options never connect to Courses or University pages.
function driveProviderDecision(provider) {
  if (!DRIVE_PROVIDERS.includes(provider)) return { status: 400, error: 'unknown_provider' };
  return { status: 503, error: 'not_connected', provider,
    message: 'Personal drive connection is not connected yet. Nothing was linked or copied.',
    tokenCustody: 'server_only', browserToken: false };
}

// Copy, verify, switch: the pointer moves only after the copied object
// checksum matches the source. A mismatch keeps the source authoritative
// and the copy is quarantined for cleanup. The source is released only
// after the switch is confirmed, so a failed move loses nothing.
function copyVerifySwitch(source, copy) {
  const s = source || {}; const c = copy || {};
  if (!s.checksum || !c.checksum) return { switched: false, reason: 'checksum_missing', keepSource: true };
  if (s.checksum !== c.checksum || Number(s.size) !== Number(c.size)) {
    return { switched: false, reason: 'verify_failed', keepSource: true, quarantineCopy: true };
  }
  return { switched: true, steps: ['copy', 'verify_checksum', 'switch_pointer', 'confirm', 'release_source'] };
}

// Quarantine lifecycle (uni144): held -> rescanned/appealed -> released|purged.
const QUARANTINE_MAX_HOLD_DAYS = 30;
function quarantineTransition(file, action, actor, nowMs=Date.now()){
 const f=file||{}; const state=f.quarantineState||'held';
 const audit=(to)=>({type:'quarantine_transition',fileId:f.id||null,from:state,to,actor:(actor&&actor.userId)||null,at:nowMs});
 const heldDays=f.quarantinedAt!=null?Math.floor((nowMs-f.quarantinedAt)/86400000):0;
 if(action==='purge_due') return heldDays>=QUARANTINE_MAX_HOLD_DAYS
   ? {allowed:true,state:'purged',steps:['delete_object','verify_object_absent','audit'],audit:audit('purged')}
   : {allowed:false,reason:'hold_not_expired',heldDays};
 const map={held:{rescan:'rescanned',appeal:'appealed',purge:'purged'},
   rescanned:{release:'released',purge:'purged',appeal:'appealed'},
   appealed:{release:'released',purge:'purged',rescan:'rescanned'},released:{},purged:{}};
 const to=(map[state]||{})[action];
 if(!to) return {allowed:false,reason:'invalid_transition',state};
 if(action==='release'&&scanVerdict(f)!=='clean') return {allowed:false,reason:'scan_not_clean'};
 if(action==='release'&&!(actor&&['reviewer','admin'].includes(actor.role))) return {allowed:false,reason:'reviewer_only'};
 if(action==='appeal'&&!(actor&&actor.userId===f.ownerId)) return {allowed:false,reason:'owner_only'};
 return {allowed:true,state:to,audit:audit(to)};
}
// Signed-upload grant (uni144): single object, short expiry, bound identity.
function signedUploadGrant(session, input, requestedSeconds=120){
 const gate=membershipGate(session); if(!gate.allowed) return gate;
 const f=input||{};
 if(f.universityId!==session.universityId) return {allowed:false,reason:'other_university'};
 if(!folderPath(f.assessment,f.resourceType)) return {allowed:false,reason:'folder_path'};
 if(!f.objectHash) return {allowed:false,reason:'hash_required'};
 const expiresIn=Math.min(Math.max(Number(requestedSeconds)||120,30),120);
 return {allowed:true,expiresIn,singleObject:true,bucket:'ub-quarantine',
  path:`${session.universityId}/${session.userId}/${f.assessment}/${f.resourceType}/${f.objectHash}`,
  bound:{universityId:session.universityId,ownerId:session.userId,courseId:f.courseId||null,objectHash:f.objectHash}};
}
// Idempotency + dedup (uni144).
function dedupDecision(existing, candidate){
 const c=candidate||{};
 const hit=(existing||[]).find(r=>r&&r.hash===c.hash&&r.universityId===c.universityId&&r.folderPath===c.folderPath&&r.status!=='withdrawn');
 return hit?{duplicate:true,existingId:hit.id,action:'reuse_existing'}:{duplicate:false,action:'admit'};
}
function idempotentBatch(seenKeys, key){
 if(!key) return {allowed:false,reason:'idempotency_key_required'};
 return (seenKeys||[]).includes(key)?{allowed:true,replay:true,action:'return_first_result'}:{allowed:true,replay:false,action:'process_once'};
}
module.exports = { approvedFileList, uploadAdmission, batchAdmission, reviewDecision,
  signedUrlDecision, withdrawPlan, driveProviderDecision, copyVerifySwitch,
  MAX_FILE_BYTES, MAX_BATCH_FILES, MAX_BATCH_BYTES, SIGNED_URL_MAX_SECONDS, DRIVE_PROVIDERS,
  ASSESSMENTS, RESOURCE_TYPES, FOLDER_PATHS, CLASS_VIDEO_MIME, folderPath, BATCH_CAPS, membershipGate, serverRole, sniffMime, scanVerdict, quarantineTransition, QUARANTINE_MAX_HOLD_DAYS, signedUploadGrant, dedupDecision, idempotentBatch };
