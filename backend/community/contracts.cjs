'use strict';
/* UniBuddy UniChat and UniVerse contracts and moderation (Block 5). Pure
   synthetic logic, NOT mounted, no network, no credentials, no real
   messages or posts. Sample behaviour on the pages is unchanged while the
   unichat and universe flags stay off, and backend flags stay off until
   the Phase 2 isolation proof passes. These functions define the exact
   decisions a future server must make; row level security remains the
   authority once connected. Course files stay inside the own university
   in every scope. UniVerse formats are permanent: Pulse stories, Sparks
   short videos, Waves long videos, Signals posts and image posts. */

const FORMATS = ['Pulse', 'Sparks', 'Waves', 'Signals'];
const CONVERSATION_TYPES = ['direct', 'group', 'study_group', 'project_team', 'club'];
const REPORT_REASONS = ['harassment', 'spam', 'copyright', 'personal_information',
  'academic_integrity', 'impersonation', 'other'];
const REPORT_TARGETS = ['profile', 'post', 'comment', 'resource', 'message', 'event'];
const MAX_MESSAGE_CHARS = 10000;
const MAX_POST_CHARS = 5000;
const MAX_COMMENT_CHARS = 3000;

const signedIn = s => Boolean(s && s.signedIn && s.userId && s.universityId);
const textOf = v => String(v || '').trim();

// UniChat folder mapping to schema: a conversation row plus the member row
// decide the folder, never client state alone. Requests are direct chats
// the student has not accepted, archived and muted are member choices, and
// a blocked direct chat leaves the inbox for the blocked folder.
function chatFolder(session, conversation, member, relations) {
  if (!signedIn(session)) return { status: 401, error: 'session_required' };
  const c = conversation || {}; const m = member || {}; const r = relations || {};
  if (c.universityId !== session.universityId) return { status: 403, error: 'other_university' };
  if (m.userId !== session.userId || m.conversationId !== c.id) {
    return { status: 403, error: 'not_member' };
  }
  if (!CONVERSATION_TYPES.includes(c.type)) return { status: 400, error: 'conversation_type' };
  if (c.type === 'direct' && r.blockedEitherWay === true) return { status: 200, folder: 'blocked' };
  if (m.archived === true) return { status: 200, folder: 'archived' };
  if (c.type === 'direct' && m.accepted !== true && c.createdBy !== session.userId) {
    return { status: 200, folder: 'requests' };
  }
  if (c.type !== 'direct') return { status: 200, folder: 'groups' };
  return { status: 200, folder: 'inbox' };
}

// Sending: member of an own-university conversation only. A block in either
// direction stops direct messages both ways and the refusal never reveals
// who blocked whom. Mute is receiver-side only and never blocks sending.
// An attachment path must sit under the own university prefix.
function sendMessageDecision(session, conversation, member, relations, input) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const c = conversation || {}; const m = member || {}; const r = relations || {};
  const f = input || {};
  if (c.universityId !== session.universityId) return { allowed: false, reason: 'other_university' };
  if (m.userId !== session.userId || m.conversationId !== c.id) {
    return { allowed: false, reason: 'not_member' };
  }
  if (c.type === 'direct' && r.blockedEitherWay === true) {
    return { allowed: false, reason: 'unavailable' };
  }
  if (c.type === 'direct' && m.accepted !== true && c.createdBy !== session.userId) {
    return { allowed: false, reason: 'request_not_accepted' };
  }
  const body = textOf(f.body);
  if (body.length > MAX_MESSAGE_CHARS) return { allowed: false, reason: 'message_length' };
  if (!body && !f.attachmentPath) return { allowed: false, reason: 'message_empty' };
  if (f.attachmentPath) {
    const parts = String(f.attachmentPath).split('/');
    if (parts.length < 4 || parts.some(p => !p || p === '.' || p === '..')) {
      return { allowed: false, reason: 'attachment_path' };
    }
    if (parts[0] !== session.universityId) return { allowed: false, reason: 'attachment_university' };
  }
  return { allowed: true, notify: r.receiverMuted === true ? 'muted' : 'normal' };
}

// Unread and read state: unread counts other members' messages after the
// member read marker, never own messages and never messages from a blocked
// sender. The marker only moves forward and never past the latest message,
// so a stale device cannot resurrect read messages as unread.
function unreadCount(session, member, messages, blockedSenderIds) {
  if (!signedIn(session)) return { status: 401, error: 'session_required', unread: 0 };
  const m = member || {}; const blocked = new Set(blockedSenderIds || []);
  const marker = Number(m.lastReadAt) || 0;
  const unread = (messages || []).filter(msg => msg
    && msg.conversationId === m.conversationId
    && msg.senderId !== session.userId
    && !blocked.has(msg.senderId)
    && Number(msg.createdAt) > marker).length;
  return { status: 200, unread };
}

function advanceReadMarker(member, requestedAt, latestMessageAt) {
  const m = member || {};
  const current = Number(m.lastReadAt) || 0;
  const wanted = Number(requestedAt) || 0;
  const latest = Number(latestMessageAt) || 0;
  const next = Math.max(current, Math.min(wanted, latest || wanted));
  return { lastReadAt: next, moved: next > current };
}

// Block, mute and report: blocking is mutual in effect for direct chat and
// hides each side from the other, muting only silences notifications for
// the student who muted, and reporting never tells the reported student
// who reported. Nobody can block or report themselves into a case.
function relationDecision(session, action, targetUserId) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  if (!targetUserId) return { allowed: false, reason: 'target_required' };
  if (targetUserId === session.userId) return { allowed: false, reason: 'self' };
  if (action === 'block') {
    return { allowed: true, effect: 'direct_chat_closed_both_ways', notifyTarget: false };
  }
  if (action === 'mute') {
    return { allowed: true, effect: 'notifications_silenced_for_actor_only', notifyTarget: false };
  }
  if (action === 'report') {
    return { allowed: true, effect: 'moderation_case_opened', notifyTarget: false };
  }
  return { allowed: false, reason: 'unknown_action' };
}

// UniVerse My university scope first: active own-university rows only,
// both directions. Hidden and removed rows never list, and a Global row
// never appears inside a university feed by accident.
function myUniversityFeed(session, rows, limit = 50) {
  if (!signedIn(session)) return { status: 401, error: 'session_required', posts: [] };
  const cap = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const posts = (rows || [])
    .filter(r => r && r.scope === 'university'
      && r.universityId === session.universityId && r.status === 'active')
    .slice(0, cap)
    .map(r => ({ id: r.id, format: r.format, kind: r.kind, body: r.body,
      authorId: r.authorId, createdAt: r.createdAt }));
  return { status: 200, posts };
}

// Global scope is a schema proposal, not a live table: a Global row carries
// scope global and no university, so Global content is never written into
// a university row. Course files are blocked in Global scope in every
// form, as a file kind, an attachment or a course link. My university
// posts always carry the session university, never a client-supplied one.
function createPostDecision(session, input) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const f = input || {};
  if (!FORMATS.includes(f.format)) return { allowed: false, reason: 'format' };
  const body = textOf(f.body);
  if (!body || body.length > MAX_POST_CHARS) return { allowed: false, reason: 'post_length' };
  const courseFile = f.kind === 'file' || Boolean(f.courseFileId) || Boolean(f.attachmentPath);
  if (f.scope === 'global') {
    if (courseFile) return { allowed: false, reason: 'course_files_own_university' };
    return { allowed: true, row: { scope: 'global', universityId: null,
      authorId: session.userId, format: f.format, kind: f.kind || 'text', body,
      status: 'pending_review' } };
  }
  if (f.scope !== 'university') return { allowed: false, reason: 'scope' };
  if (f.universityId && f.universityId !== session.universityId) {
    return { allowed: false, reason: 'other_university' };
  }
  return { allowed: true, row: { scope: 'university', universityId: session.universityId,
    authorId: session.userId, format: f.format, kind: f.kind || 'text', body,
    status: 'active' } };
}

// Comments follow the post scope: a comment on a university post stays in
// that university, and a Global comment can never attach a course file.
function commentDecision(session, post, input) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const p = post || {}; const f = input || {};
  if (p.status !== 'active') return { allowed: false, reason: 'post_unavailable' };
  if (p.scope === 'university' && p.universityId !== session.universityId) {
    return { allowed: false, reason: 'other_university' };
  }
  if (p.scope === 'global' && (f.courseFileId || f.attachmentPath)) {
    return { allowed: false, reason: 'course_files_own_university' };
  }
  const body = textOf(f.body);
  if (!body || body.length > MAX_COMMENT_CHARS) return { allowed: false, reason: 'comment_length' };
  return { allowed: true, row: { scope: p.scope,
    universityId: p.scope === 'global' ? null : session.universityId,
    postId: p.id, authorId: session.userId, body } };
}

// Moderation queue: one open case per reporter and target, personal
// information and harassment first, oldest first inside a severity band.
// A report about own-university content stays with that university queue;
// Global reports go to the platform queue with no university attached.
const SEVERITY = { personal_information: 0, harassment: 1, impersonation: 2,
  copyright: 3, academic_integrity: 4, spam: 5, other: 6 };

function reportIntake(session, input, openCases) {
  if (!signedIn(session)) return { status: 401, error: 'session_required' };
  const f = input || {};
  if (!REPORT_TARGETS.includes(f.targetType)) return { status: 400, error: 'target_type' };
  if (!f.targetId) return { status: 400, error: 'target_required' };
  if (!REPORT_REASONS.includes(f.reason)) return { status: 400, error: 'reason' };
  if (f.targetAuthorId === session.userId) return { status: 400, error: 'self_report' };
  const duplicate = (openCases || []).some(c => c && c.reporterId === session.userId
    && c.targetType === f.targetType && c.targetId === f.targetId
    && (c.status === 'open' || c.status === 'reviewing'));
  if (duplicate) return { status: 200, duplicate: true, created: false };
  const global = f.scope === 'global';
  if (!global && f.universityId && f.universityId !== session.universityId) {
    return { status: 403, error: 'other_university' };
  }
  return { status: 201, created: true, case: { reporterId: session.userId,
    targetType: f.targetType, targetId: f.targetId, reason: f.reason,
    details: textOf(f.details).slice(0, 2000), status: 'open',
    queue: global ? 'platform' : 'university',
    universityId: global ? null : session.universityId,
    notifyTarget: false } };
}

function moderationQueue(cases) {
  return (cases || [])
    .filter(c => c && (c.status === 'open' || c.status === 'reviewing'))
    .slice()
    .sort((a, b) => (SEVERITY[a.reason] ?? 9) - (SEVERITY[b.reason] ?? 9)
      || Number(a.createdAt || 0) - Number(b.createdAt || 0))
    .map(c => c.id);
}

// Moderation action and appeal: only a moderator with MFA acts, never on
// a case about their own content and never as the reporter. Every action
// writes a redacted audit entry. The author may appeal once, and the
// appeal is decided by a different moderator than the first decision.
function moderationAction(moderator, reportCase, action) {
  const m = moderator || {}; const c = reportCase || {};
  if (!m.signedIn || m.role !== 'moderator') return { allowed: false, reason: 'moderator_only' };
  if (m.mfa !== true) return { allowed: false, reason: 'mfa_required' };
  if (c.targetAuthorId === m.userId) return { allowed: false, reason: 'own_content' };
  if (c.reporterId === m.userId) return { allowed: false, reason: 'reporter_conflict' };
  if (c.queue === 'university' && c.universityId !== m.universityId) {
    return { allowed: false, reason: 'other_university_queue' };
  }
  if (!['hide', 'remove', 'dismiss', 'warn'].includes(action)) {
    return { allowed: false, reason: 'unknown_action' };
  }
  return { allowed: true, action, decidedBy: m.userId,
    audit: { caseId: c.id, action, actorId: m.userId, redacted: true },
    notifyAuthor: action !== 'dismiss', notifyReporter: true };
}

function appealDecision(session, reportCase, decision) {
  if (!signedIn(session)) return { allowed: false, reason: 'signed_out' };
  const c = reportCase || {}; const d = decision || {};
  if (c.targetAuthorId !== session.userId) return { allowed: false, reason: 'author_only' };
  if (!['hide', 'remove', 'warn'].includes(d.action)) {
    return { allowed: false, reason: 'nothing_to_appeal' };
  }
  if (c.appealUsed === true) return { allowed: false, reason: 'appeal_already_used' };
  return { allowed: true, appeal: { caseId: c.id, appellantId: session.userId,
    status: 'open', excludeReviewerId: d.decidedBy || null } };
}

module.exports = { chatFolder, sendMessageDecision, unreadCount, advanceReadMarker,
  relationDecision, myUniversityFeed, createPostDecision, commentDecision,
  reportIntake, moderationQueue, moderationAction, appealDecision,
  FORMATS, CONVERSATION_TYPES, REPORT_REASONS, MAX_MESSAGE_CHARS, MAX_POST_CHARS };
