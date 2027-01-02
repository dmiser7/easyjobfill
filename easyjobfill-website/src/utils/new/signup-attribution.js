/*
 * File:
 *   signup-attribution.js
 *
 * Description:
 *   Remembers where a visitor first came from (first visit wins, kept 90 days) so sign-ups can be counted by source
 *   on the admin dashboard. Also sends simple events to Google Tag Manager if a container is ever added.
 */

const KEY = 'ejf_attribution';
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

const clip = (value, max) => (value || '').toString().slice(0, max);

/** Call once per page load. Saves the first source seen; later visits don't overwrite it. */
export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    const existing = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (existing && Date.now() - (existing.at || 0) < MAX_AGE_MS) return;

    const params = new URLSearchParams(window.location.search);
    let referrerHost = '';
    try {
      referrerHost = document.referrer ? new URL(document.referrer).hostname : '';
    } catch (e) {
      referrerHost = '';
    }
    const ownSite = referrerHost.endsWith('easyjobfill.com') || referrerHost === window.location.hostname;
    const source =
      params.get('utm_source') ||
      params.get('ref') ||
      (referrerHost && !ownSite ? referrerHost.replace(/^www\./, '') : '') ||
      'direct';

    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        at: Date.now(),
        source: clip(source, 120),
        campaign: clip(params.get('utm_campaign'), 120),
        landingPath: clip(window.location.pathname, 300),
        referrer: clip(ownSite ? '' : document.referrer, 300),
      })
    );
  } catch (e) {
    // Storage blocked (private mode etc.): tracking is optional.
  }
}

/** What to send with a sign-up: { source, campaign, landingPath, referrer } or undefined. */
export function getAttribution() {
  if (typeof window === 'undefined') return undefined;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (!saved) return undefined;
    const { source, campaign, landingPath, referrer } = saved;
    return { source, campaign, landingPath, referrer };
  } catch (e) {
    return undefined;
  }
}

/** Google Tag Manager event (does nothing unless a GTM container is set up). */
export function trackEvent(event, params = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
  } catch (e) {
    // ignore
  }
}
