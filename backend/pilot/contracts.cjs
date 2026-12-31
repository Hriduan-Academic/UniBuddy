'use strict';
// Uni146 Block 7: closed AIUB pilot readiness. Staged contracts only.
// Backend disabled, all flags off, NO-GO until hosted isolation proof.
const PILOT_SCOPE = Object.freeze(['catalogue', 'course-files', 'my-requests']);
const FROZEN = Object.freeze(['unichat', 'universe-posting', 'payments', 'creator-payouts', 'live-generative-buddy', 'native-apps']);
function pilotScopeGate(feature) {
  if (PILOT_SCOPE.includes(feature)) return { allowed: true, feature, scope: 'closed-aiub-pilot' };
  return { allowed: false, feature, reason: FROZEN.includes(feature) ? 'frozen-until-isolation-proven' : 'outside-pilot-scope' };
}
function pilotReadinessGate(input) {
  input = input || {}; const blockers = [];
  if (input.hostedIsolation35of35 !== true) blockers.push('hosted-isolation-35of35-required');
  if (input.institution !== 'AIUB') blockers.push('closed-pilot-aiub-only');
  if (input.eduMailExactRecordedDomain !== true) blockers.push('recorded-edu-mail-required');
  if (input.roleApproval !== true) blockers.push('role-approval-required');
  if (!input.moderatorRota || !input.moderatorRota.dailyModerator || !(input.moderatorRota.responseHours > 0)) blockers.push('moderator-rota-and-response-time-required');
  if (input.legalReview !== true) blockers.push('bangladeshi-lawyer-privacy-terms-review-required');
  if (input.adminMfaAal2 !== true) blockers.push('admin-mfa-aal2-required');
  if (input.uploadQuarantineScanner !== true) blockers.push('upload-quarantine-scanner-required');
  if (input.deletionExportProven !== true) blockers.push('deletion-export-proof-required');
  if (input.backupRestoreProven !== true) blockers.push('backup-restore-proof-required');
  if (input.incidentStatusSupport !== true) blockers.push('incident-status-support-required');
  if (input.killSwitch !== true) blockers.push('kill-switch-required');
  return { ready: blockers.length === 0, blockers, scope: PILOT_SCOPE.slice(), frozen: FROZEN.slice(), backendEnabled: false, flagsOff: true };
}
function moderationSla(report) {
  report = report || {};
  const high = ['exam-leak', 'assignment-selling', 'harassment', 'personal-data'].includes(report.reason);
  return { priority: high ? 'high' : 'normal', acknowledgeHours: high ? 4 : 24, decideHours: high ? 24 : 72, appealDifferentReviewer: true, ruleLinked: true };
}
function incidentGate(incident) {
  incident = incident || {};
  const sev = ['sev1-isolation', 'sev2-safety', 'sev3-availability'].includes(incident.severity) ? incident.severity : 'sev3-availability';
  return { severity: sev, freezePilot: sev === 'sev1-isolation', statusPageUpdate: true, founderNotify: sev !== 'sev3-availability', postmortemRequired: sev !== 'sev3-availability' };
}
module.exports = { PILOT_SCOPE, FROZEN, pilotScopeGate, pilotReadinessGate, moderationSla, incidentGate };
