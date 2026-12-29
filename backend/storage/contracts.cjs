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
const MAX_BATCH_FILES = 10;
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

// Approved file list: own university and approved status only, both
// directions. Pending, quarantined, withdrawn and rejected rows never list,
// and the private storage path never leaves the server in a list response.
function approvedFileList(session, rows, limit = 100) {
  if (!signedIn(session)) return { status: 401, error: 'session_required', files: [] };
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
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const f = input || {};
  if (f.universityId !== session.universityId) return { allowed: false, reason: 'other_university' };
  if (!ASSESSMENTS.includes(f.assessment)) return { allowed: false, reason: 'assessment' };
  if (!RESOURCE_TYPES.includes(f.resourceType)) {
    return { allowed: false, reason: 'resource_type' };
  }
  if (f.resourceType === 'Classes'
      && !['owner', 'teacher'].includes(f.uploaderRole || session.role)) {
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
  if (f.resourceType === 'Classes' && !CLASS_VIDEO_MIME.includes(f.file.type)) {
    return { allowed: false, reason: 'classes_video_only' };
  }
  if (f.resourceType !== 'Classes' && !ALLOWED_MIME.includes(f.file.type)) {
    return { allowed: false, reason: 'file_type' };
  }
  if (!(Number(f.file.size) > 0) || Number(f.file.size) > MAX_FILE_BYTES) return { allowed: false, reason: 'file_size' };
  return { allowed: true, lane: 'green', status: 'pending' };
}

// Quota and batch abuse: one batch is capped by count and total bytes, and
// a user at quota cannot start another upload. Partial batches never admit
// the file that crosses a cap.
function batchAdmission(usage, batch) {
  const u = usage || {}; const b = batch || {};
  const files = Array.isArray(b.files) ? b.files : [];
  if (files.length === 0) return { allowed: false, reason: 'batch_empty' };
  if (files.length > MAX_BATCH_FILES) return { allowed: false, reason: 'batch_count' };
  const batchBytes = files.reduce((sum, f) => sum + (Number(f && f.size) || 0), 0);
  if (batchBytes > MAX_BATCH_BYTES) return { allowed: false, reason: 'batch_bytes' };
  const quota = Number(u.quotaBytes) || 0;
  if (quota > 0 && (Number(u.usedBytes) || 0) + batchBytes > quota) return { allowed: false, reason: 'quota' };
  if (Number(u.uploadsToday) >= Number(u.dailyUploadCap) && Number(u.dailyUploadCap) > 0) {
    return { allowed: false, reason: 'daily_cap' };
  }
  return { allowed: true, batchBytes };
}

// Scan and rights review: a file reaches approved only with a clean scan
// and a completed rights review. Infected, unknown or unscanned files are
// quarantined, never listed and never signed. Amber lane always needs a
// human rights decision; no automatic approval.
function reviewDecision(file) {
  const f = file || {};
  if (f.scanStatus === 'infected') return { status: 'quarantined', reason: 'malware' };
  if (f.scanStatus !== 'clean') return { status: 'quarantined', reason: 'scan_pending' };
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
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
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
  if (!signedIn(session)) return { status: 401, error: 'session_required' };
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

module.exports = { approvedFileList, uploadAdmission, batchAdmission, reviewDecision,
  signedUrlDecision, withdrawPlan, driveProviderDecision, copyVerifySwitch,
  MAX_FILE_BYTES, MAX_BATCH_FILES, MAX_BATCH_BYTES, SIGNED_URL_MAX_SECONDS, DRIVE_PROVIDERS,
  ASSESSMENTS, RESOURCE_TYPES, FOLDER_PATHS, CLASS_VIDEO_MIME, folderPath };
