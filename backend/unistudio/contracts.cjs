'use strict';
/* UniBuddy UniStudio lifecycle and Integrity Tier 2 readiness (Block 6).
   Pure synthetic logic, NOT mounted, no network, no credentials, no real
   drafts, uploads or student writing. UniStudio stays device-only with
   honest not-connected wording and the unistudio flag stays off until
   the Phase 2 isolation proof passes. Integrity Tier 1 stays on-device;
   Tier 2 is readiness design only, no detector is connected and no
   evasion claim is made. An AI-writing signal is never a verdict. */

const FORMATS = ['video', 'announcement', 'notes', 'slides', 'books', 'links'];
const VIDEO_VISIBILITY = ['public', 'private', 'unlisted', 'scheduled', 'university'];
const OTHER_VISIBILITY = ['private', 'unlisted', 'scheduled', 'university'];
const RIGHTS_CHOICES = ['own', 'permission', 'open_license', 'link_only'];
const LIFECYCLE = ['draft', 'in_review', 'scheduled', 'published', 'unlisted',
  'private', 'withdrawn', 'removed'];
const TRANSITIONS = {
  draft: ['in_review', 'private', 'withdrawn'],
  in_review: ['draft', 'scheduled', 'published', 'private'],
  scheduled: ['published', 'draft', 'private', 'withdrawn'],
  published: ['unlisted', 'private', 'withdrawn'],
  unlisted: ['published', 'private', 'withdrawn'],
  private: ['draft', 'in_review', 'withdrawn'],
  withdrawn: ['draft'],
  removed: []
};

const signedIn = s => Boolean(s && s.signedIn && s.userId && s.universityId);

// Draft versioning by field name: every save records which named fields
// changed and the version they changed from, so two devices editing
// different fields merge cleanly and the same field edited from a stale
// version is a visible conflict, never a silent overwrite.
function draftSaveDecision(draft, save) {
  const d = draft || {}; const f = save || {};
  if (f.authorId !== d.authorId) return { allowed: false, reason: 'not_author' };
  if (!FORMATS.includes(d.format)) return { allowed: false, reason: 'format' };
  const fields = f.fields && typeof f.fields === 'object' ? Object.keys(f.fields) : [];
  if (fields.length === 0) return { allowed: false, reason: 'no_fields' };
  if (Number(f.baseVersion) !== Number(d.version)) {
    const overlap = fields.filter(name => (d.changedSinceBase || []).includes(name));
    if (overlap.length > 0) {
      return { allowed: false, reason: 'field_conflict', conflictFields: overlap,
        currentVersion: d.version };
    }
    return { allowed: true, merged: true, nextVersion: Number(d.version) + 1,
      changedFields: fields };
  }
  return { allowed: true, merged: false, nextVersion: Number(d.version) + 1,
    changedFields: fields };
}

// Course picker: the course must belong to the student's own university
// catalogue and match the chosen assessment. A course from another
// university can never be picked, and free-text course names never create
// catalogue rows.
function coursePickerDecision(session, course, assessment) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const c = course || {};
  if (!c.id || !c.code) return { allowed: false, reason: 'catalogue_course_required' };
  if (c.universityId !== session.universityId) return { allowed: false, reason: 'other_university' };
  if (!['Mid', 'Final'].includes(assessment)) return { allowed: false, reason: 'assessment' };
  return { allowed: true, courseId: c.id, assessment };
}

// Visibility and rights mapping: only Video and Announcement may be
// Public, every other format tops out at University with University as
// the safe default. Books are link only, unclear rights are never hosted,
// and a Global or Public choice never carries a course file.
function visibilityRightsDecision(input) {
  const f = input || {};
  if (!FORMATS.includes(f.format)) return { allowed: false, reason: 'format' };
  const allowedVisibility = (f.format === 'video' || f.format === 'announcement')
    ? VIDEO_VISIBILITY : OTHER_VISIBILITY;
  const visibility = f.visibility || 'university';
  if (!allowedVisibility.includes(visibility)) return { allowed: false, reason: 'visibility' };
  if (!RIGHTS_CHOICES.includes(f.rightsChoice)) return { allowed: false, reason: 'rights_unclear' };
  if (f.format === 'books' && f.rightsChoice !== 'link_only') {
    return { allowed: false, reason: 'books_link_only' };
  }
  if (visibility === 'public' && (f.courseFileId || f.courseId)) {
    return { allowed: false, reason: 'course_files_own_university' };
  }
  if (f.rightsChoice === 'link_only' && f.file) return { allowed: false, reason: 'link_only_no_file' };
  return { allowed: true, visibility, rightsChoice: f.rightsChoice };
}

// Publish lifecycle: states move only along the named transitions.
// Publishing needs rights, visibility and course checks already passed
// plus a completed review for anything beyond private. Removed is
// terminal for the creator; only moderation appeal can reopen it.
function lifecycleTransition(session, item, toState, checks) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const it = item || {}; const k = checks || {};
  if (it.authorId !== session.userId) return { allowed: false, reason: 'not_author' };
  if (it.universityId && it.universityId !== session.universityId) {
    return { allowed: false, reason: 'other_university' };
  }
  if (!LIFECYCLE.includes(it.state) || !LIFECYCLE.includes(toState)) {
    return { allowed: false, reason: 'state' };
  }
  if (!(TRANSITIONS[it.state] || []).includes(toState)) {
    return { allowed: false, reason: 'transition', from: it.state, to: toState };
  }
  if (toState === 'published' || toState === 'scheduled') {
    if (k.rightsPassed !== true) return { allowed: false, reason: 'rights_check' };
    if (k.visibilityPassed !== true) return { allowed: false, reason: 'visibility_check' };
    if (k.reviewPassed !== true) return { allowed: false, reason: 'review_check' };
    if (toState === 'scheduled' && !(Number(k.publishAt) > Number(k.now))) {
      return { allowed: false, reason: 'schedule_time' };
    }
  }
  return { allowed: true, from: it.state, to: toState,
    audit: { itemId: it.id, from: it.state, to: toState, actorId: session.userId } };
}

// Video and announcement table proposals are design records only. They
// name the columns a later migration rehearsal must prove with isolation
// cases before anything is created in a database.
const TABLE_PROPOSALS = {
  ub_unistudio_videos: ['id', 'university_id', 'author_id', 'title', 'visibility',
    'rights_choice', 'lifecycle_state', 'scheduled_at', 'created_at'],
  ub_unistudio_announcements: ['id', 'university_id', 'author_id', 'title', 'body',
    'visibility', 'lifecycle_state', 'scheduled_at', 'created_at'],
  ub_unistudio_draft_versions: ['id', 'draft_id', 'author_id', 'version',
    'changed_fields', 'created_at']
};

// Integrity Tier 2 readiness: a source enters the similarity corpus only
// with a recorded licence basis. Own-university student work needs
// consent and isolation proof, open sources need their licence recorded,
// and paywalled or unclear sources stay metadata only, never full text.
function corpusAdmissionDecision(source) {
  const f = source || {};
  if (f.kind === 'own_university_student_work') {
    if (f.consent !== true) return { admitted: false, reason: 'consent_required' };
    if (f.isolationProven !== true) return { admitted: false, reason: 'isolation_proof_required' };
    return { admitted: true, scope: 'own_university_only' };
  }
  if (f.kind === 'open_access') {
    if (!f.licence) return { admitted: false, reason: 'licence_register_required' };
    return { admitted: true, scope: 'licensed_full_text', licence: f.licence };
  }
  if (f.kind === 'paywalled') return { admitted: false, reason: 'metadata_only' };
  return { admitted: false, reason: 'source_kind' };
}

// Calibration readiness for Bangladeshi English writers: a threshold is
// usable only after a labelled synthetic calibration set covering
// Bangladeshi English writing patterns reports false positive and false
// negative rates, and a human reviewer can see those rates beside any
// signal. Until then every Tier 2 result stays a readiness note.
function calibrationGate(report) {
  const r = report || {};
  if (r.syntheticOnly !== true) return { ready: false, reason: 'synthetic_calibration_only' };
  if (r.bangladeshiEnglishCovered !== true) return { ready: false, reason: 'coverage_required' };
  if (typeof r.falsePositiveRate !== 'number' || typeof r.falseNegativeRate !== 'number') {
    return { ready: false, reason: 'error_rates_required' };
  }
  if (r.humanReviewPath !== true) return { ready: false, reason: 'human_review_required' };
  return { ready: true, falsePositiveRate: r.falsePositiveRate,
    falseNegativeRate: r.falseNegativeRate };
}

// Integrity result wording: similarity is evidence with sources named,
// the AI-writing signal is a signal with its error rates, and no result
// is ever worded as proof, a verdict or a misconduct finding. A human
// decides, and the student can appeal to a different reviewer.
function integrityResultDecision(result) {
  const r = result || {};
  const banned = ['proof of', 'verdict', 'guilty', 'misconduct confirmed', 'detected cheating'];
  const wording = String(r.wording || '').toLowerCase();
  if (banned.some(term => wording.includes(term))) {
    return { allowed: false, reason: 'verdict_wording' };
  }
  if (r.similarityPercent != null && !(Array.isArray(r.sources) && r.sources.length > 0)) {
    return { allowed: false, reason: 'sources_required' };
  }
  if (r.aiSignal != null && typeof r.falsePositiveRate !== 'number') {
    return { allowed: false, reason: 'error_rate_required' };
  }
  return { allowed: true, label: 'evidence_for_human_review', appealAvailable: true };
}

module.exports = { draftSaveDecision, coursePickerDecision, visibilityRightsDecision,
  lifecycleTransition, corpusAdmissionDecision, calibrationGate, integrityResultDecision,
  FORMATS, VIDEO_VISIBILITY, OTHER_VISIBILITY, LIFECYCLE, TRANSITIONS, TABLE_PROPOSALS };
