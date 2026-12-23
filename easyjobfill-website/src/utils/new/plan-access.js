/*
 * File:
 *   plan-access.js
 *
 * Description:
 *   Rules for recruiters who don't have a paid plan.
 *   - The Free plan is being retired. Existing Free users keep access until the end of
 *     January 30, 2027 (US Eastern). After that they must choose a paid plan.
 *   - Recruiters who sign up on or after NEW_SIGNUPS_MUST_PAY_FROM must choose a paid plan
 *     right away.
 */

// End of Jan 30, 2027 in US Eastern time (05:00 UTC on Jan 31).
export const FREE_PLAN_ENDS_AT = Date.parse('2027-01-31T05:00:00Z');

// Accounts created on or after this moment have no free period.
export const NEW_SIGNUPS_MUST_PAY_FROM = Date.parse('2026-12-23T05:00:00Z');

// Pages a recruiter without a paid plan can still open.
const ALWAYS_ALLOWED_PATH_PREFIXES = [
  '/dashboard/subscriptions',
  '/dashboard/payments',
  '/dashboard/account-settings',
];

/**
 * 0 = no paid plan (Free), 1 = Starter, 2 = Basic, 3 = Semi-Pro, 4 = Pro.
 */
export const getPlanTier = (subscriptionType) => {
  if (!subscriptionType) return 0;
  const normType = subscriptionType.toLowerCase().replace(/[\s-]/g, '_');
  if (normType === 'free') return 0;
  if (normType.includes('starter')) return 1;
  if (normType.includes('semi')) return 3;
  if (normType.includes('pro')) return 4;
  if (normType.includes('basic')) return 2;
  return 0;
};

/**
 * True when this user must choose a paid plan before using the dashboard.
 */
export const mustChoosePlan = (user, now = Date.now()) => {
  if (!user || user.accountType !== 'recruiter') return false;
  // Admins viewing a recruiter's account are never blocked.
  if (typeof user.adminAuthenticationKey !== 'undefined') return false;
  if (getPlanTier(user.subscription?.type) > 0) return false;
  if (now >= FREE_PLAN_ENDS_AT) return true;
  const createdAt = user.accountCreatedAt ? Date.parse(user.accountCreatedAt) : NaN;
  return !Number.isNaN(createdAt) && createdAt >= NEW_SIGNUPS_MUST_PAY_FROM;
};

export const isPathAllowedWithoutPlan = (pathname) =>
  ALWAYS_ALLOWED_PATH_PREFIXES.some((prefix) => (pathname || '').startsWith(prefix));
