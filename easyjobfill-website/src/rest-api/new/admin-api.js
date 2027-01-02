/*
 * File:
 *   admin-api.js
 *
 * Description:
 *   Admin-only requests: deleting user accounts and counting subscribed users.
 *   They use the admin key from the admin's log-in.
 */

import RestApiConstants from './rest-api-constants';

const adminHeaders = (adminAuthenticationKey) => ({
  ...RestApiConstants.DEFAULT_REQUEST_HEADERS,
  Authorization: 'Bearer ' + adminAuthenticationKey,
});

const readJson = async (response) => {
  try {
    return await response.json();
  } catch (e) {
    return {};
  }
};

/** Resolves with { totalSubscribed, canceling, byPlan: { starter, basic, semi_pro, pro } }. */
export async function fetchSubscriptionStats(adminAuthenticationKey) {
  const response = await fetch(`${RestApiConstants.BASE_URL}/admin/subscription_stats`, {
    headers: adminHeaders(adminAuthenticationKey),
  });
  const json = await readJson(response);
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || `Could not load subscription numbers (HTTP ${response.status})`);
  }
  return json;
}

/**
 * Delete a user account as the admin (no password needed).
 * accountType: 'recruiter' | 'employee' | 'searchFirm'
 * Resolves with { hadPaidSubscription, stripeSubscriptionCanceled, stripeMessage }.
 */
export async function deleteUserAsAdmin(userId, accountType, cancelStripeSubscription, adminAuthenticationKey) {
  const type = accountType === 'searchFirm' ? 'search_firm' : accountType;
  const response = await fetch(
    `${RestApiConstants.BASE_URL}/admin/users/${encodeURIComponent(userId)}/${type}` +
      `?cancelStripeSubscription=${cancelStripeSubscription ? 'true' : 'false'}`,
    { method: 'DELETE', headers: adminHeaders(adminAuthenticationKey) }
  );
  const json = await readJson(response);
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || `The account could not be deleted (HTTP ${response.status})`);
  }
  return json;
}

/** The current user lists, with each paid recruiter's plan. Resolves with { recruiters, employees, searchFirms }. */
export async function fetchAllUsersAsAdmin(adminAuthenticationKey) {
  const response = await fetch(`${RestApiConstants.BASE_URL}/admin/users_with_plans`, {
    headers: adminHeaders(adminAuthenticationKey),
  });
  const json = await readJson(response);
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || `Could not load users (HTTP ${response.status})`);
  }
  return json.allApplicationUsers;
}

/**
 * Sync recruiter plans in the database from Stripe. With apply=false it only reports what would change.
 * Resolves with { applied, activeInStripe, updated[], setToFree[], notLinkedToAccount[], skipped[], alreadyCorrect }.
 */
export async function syncPlansFromStripe(adminAuthenticationKey, apply) {
  const response = await fetch(
    `${RestApiConstants.BASE_URL}/admin/stripe_sync?apply=${apply ? 'true' : 'false'}`,
    { method: 'POST', headers: adminHeaders(adminAuthenticationKey) }
  );
  const json = await readJson(response);
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || `The sync failed (HTTP ${response.status})`);
  }
  return json;
}

/** Recruiter funnel for the last `days` days (0 = all time). */
export async function fetchRecruiterFunnel(adminAuthenticationKey, days) {
  const response = await fetch(`${RestApiConstants.BASE_URL}/admin/recruiter_funnel?days=${days}`, {
    headers: adminHeaders(adminAuthenticationKey),
  });
  const json = await readJson(response);
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || `Could not load the funnel (HTTP ${response.status})`);
  }
  return json;
}
