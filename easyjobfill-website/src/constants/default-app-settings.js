/*
 * File:
 *   default-app-settings.js
 *
 * Description:
 *   Built-in defaults for the settings the admin can edit in Dashboard > Admin > Site Settings.
 *   They are used until the admin saves their own version.
 */

export const SIDE_MENU_ICON_OPTIONS = Object.freeze([
  { key: 'link', label: 'Link' },
  { key: 'file', label: 'Document' },
  { key: 'form', label: 'Form' },
  { key: 'video', label: 'Video' },
  { key: 'chart', label: 'Chart' },
]);

export const SIDE_MENU_AUDIENCE_OPTIONS = Object.freeze([
  { key: 'recruiter', label: 'Recruiters' },
  { key: 'employee', label: 'Employers' },
  { key: 'searchFirm', label: 'Search firms' },
]);

// The "Resources" section of the side menu.
export const DEFAULT_SIDE_MENU_ITEMS = Object.freeze([
  {
    id: 'dlm-pro',
    title: 'DLM PRO',
    url: 'https://dlmprofessional.com/',
    icon: 'chart',
    audiences: ['recruiter'],
  },
  {
    id: 'w9-form',
    title: 'W9 Form',
    url: 'https://app.hellosign.com/s/Lu0F7lVj',
    icon: 'form',
    audiences: ['recruiter'],
  },
  {
    id: 'ach-form',
    title: 'ACH Direct Deposit Form',
    url: 'https://app.hellosign.com/s/CBwin8Ue',
    icon: 'form',
    audiences: ['recruiter'],
  },
  {
    id: 'submission-template',
    title: 'Submission Template',
    url: '/documents/submission_template.docx',
    icon: 'file',
    audiences: ['recruiter'],
  },
  {
    id: 'getting-started-video',
    title: 'Getting Started Video',
    url: 'https://zoom.us/rec/share/Bt8Ko7SSh9BdADujLHl6Mx2GFTrb12zL6RxjsZtgyNxYA9P7SxDBJO7Uws8xHxYg.7W_rIpcD2QRBx5Lr',
    icon: 'video',
    audiences: ['recruiter'],
  },
]);

// Candidate status options. `hidden` statuses stay on candidates that already have them,
// but can't be chosen any more.
export const DEFAULT_CANDIDATE_STATUSES = Object.freeze([
  { key: 'inReview', label: 'In Review' },
  { key: 'attemptedContact', label: 'Attempted Contact' },
  { key: 'interviewScheduled', label: 'Interview Scheduled' },
  { key: 'noResponseFromCandidate', label: 'No Response from Candidate' },
  { key: 'declinedOffer', label: 'Declined Offer' },
  { key: 'acceptedOffer', label: 'Accepted Offer' },
  { key: 'hired', label: 'Hired' },
  { key: 'jobFilled', label: 'Job Filled' },
  { key: 'anotherCandidateHired', label: 'Another Candidate Hired' },
  { key: 'rejectedDoesNotMeetRequirements', label: 'Rejected Does Not Meet Requirements' },
  {
    key: 'rejectedMoreQualifiedCandidatesInPipeline',
    label: 'Rejected More Qualified Candidates in Pipeline',
  },
  { key: 'inRetention', label: 'In Retention' },
  { key: 'alreadyAppliedThroughAnotherSource', label: 'Already applied through another source' },
  { key: 'followUpRequest', label: 'Follow up request' },
  { key: 'commentAdded', label: 'Comment added' },
  { key: 'jobOnHold', label: 'Job on hold' },
]);

/**
 * Turn a label like "Offer Extended" into a status key like "offerExtended".
 * Only letters are kept so the backend can store it.
 */
export const makeStatusKey = (label) => {
  const words = (label || '')
    .replace(/[^A-Za-z\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  return words
    .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join('')
    .slice(0, 60);
};
