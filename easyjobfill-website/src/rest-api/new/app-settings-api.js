/*
 * File:
 *   app-settings-api.js
 *
 * Description:
 *   Read and save the settings the admin edits in Dashboard > Admin > Site Settings
 *   (backend: /app_settings/{id}). Reads are cached for the browser session.
 */

import { useEffect, useState } from 'react';
import RestApiConstants from './rest-api-constants';
import { DEFAULT_CANDIDATE_STATUSES } from 'src/constants/default-app-settings';

export const APP_SETTING_IDS = Object.freeze({
  SIDE_MENU: 'dashboard_side_menu',
  CANDIDATE_STATUSES: 'candidate_statuses',
});

const cache = {};
const listeners = {};

const notify = (id) => (listeners[id] || []).forEach((fn) => fn(cache[id]));

/**
 * Returns the saved items, or null if the admin has never saved this setting.
 */
export async function fetchAppSetting(id, { force = false } = {}) {
  if (!force && Object.prototype.hasOwnProperty.call(cache, id)) {
    return cache[id];
  }
  const response = await fetch(`${RestApiConstants.BASE_URL}/app_settings/${id}`, {
    headers: RestApiConstants.DEFAULT_REQUEST_HEADERS,
  });
  if (!response.ok) {
    throw new Error(`Could not load setting ${id} (HTTP ${response.status})`);
  }
  const json = await response.json();
  cache[id] = Array.isArray(json.items) ? json.items : null;
  notify(id);
  return cache[id];
}

export async function saveAppSetting(id, items, adminAuthenticationKey) {
  const response = await fetch(`${RestApiConstants.BASE_URL}/app_settings/${id}`, {
    method: 'PUT',
    headers: {
      ...RestApiConstants.DEFAULT_REQUEST_HEADERS,
      Authorization: 'Bearer ' + adminAuthenticationKey,
    },
    body: JSON.stringify({ items }),
  });
  let json = {};
  try {
    json = await response.json();
  } catch (e) {
    // ignore: handled below
  }
  if (!response.ok || json.status !== 'OK') {
    throw new Error(json?.error?.message || json?.message || `Save failed (HTTP ${response.status})`);
  }
  cache[id] = json.items;
  notify(id);
  return json.items;
}

/**
 * React hook: the saved items for a setting, or `defaults` until/unless the admin has saved some.
 */
export function useAppSetting(id, defaults) {
  const [items, setItems] = useState(
    Object.prototype.hasOwnProperty.call(cache, id) && cache[id] ? cache[id] : defaults
  );

  useEffect(() => {
    let active = true;
    const onChange = (value) => {
      if (active) setItems(value || defaults);
    };
    listeners[id] = [...(listeners[id] || []), onChange];
    fetchAppSetting(id)
      .then(onChange)
      .catch(() => {
        // Keep the defaults if the settings can't be loaded.
      });
    return () => {
      active = false;
      listeners[id] = (listeners[id] || []).filter((fn) => fn !== onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return items;
}

/**
 * React hook for the candidate status options the admin set up.
 *   options:            statuses that can be chosen (not hidden), in the admin's order
 *   optionsWith(key):   the same, plus `key` if a candidate already has a removed or hidden status
 *   labelFor(key):      the display name for a status key
 */
export function useCandidateStatuses() {
  const all = useAppSetting(APP_SETTING_IDS.CANDIDATE_STATUSES, DEFAULT_CANDIDATE_STATUSES) || [];

  const labelFor = (key) => {
    if (!key) return '';
    const found = all.find((s) => s.key === key) || DEFAULT_CANDIDATE_STATUSES.find((s) => s.key === key);
    if (found) return found.label;
    // Unknown key: "offerExtended" -> "Offer extended"
    const spaced = key.replace(/([A-Z])/g, ' $1').toLowerCase();
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
  };
  const options = all.filter((s) => !s.hidden);
  const optionsWith = (key) =>
    !key || options.some((s) => s.key === key) ? options : [...options, { key, label: labelFor(key) }];

  return { options, optionsWith, labelFor };
}
