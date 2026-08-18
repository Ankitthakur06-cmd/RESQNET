/**
 * settingsService — THE SINGLE SEAM between the Settings page and real
 * settings data, mirroring services/dataService.js's role for the rest of
 * the app. No Settings component reads mock data or writes state
 * directly; every read/write goes through a function here.
 *
 * Everything below is in-memory (module-level "store" variables), which
 * is enough to satisfy "settings persist during the current session" —
 * a value changed in one panel and re-fetched elsewhere in the same
 * session reflects the change. It resets on a full page reload, which is
 * expected until real persistence exists.
 *
 * TO CONNECT A REAL BACKEND: replace each store/function pair with a
 * `fetch('/api/...')` GET for the fetch* function and a PUT/PATCH for the
 * update* function, resolving to the same shape. Nothing in
 * components/pages needs to change.
 */
import { MOCK_TEAM } from '../mock/mockData';
import {
  MOCK_PROFILE,
  DEFAULT_AVAILABILITY,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_EMERGENCY_PREFERENCES,
  DEFAULT_INTERFACE_PREFERENCES,
  DEFAULT_SHARE_LOCATION,
} from '../mock/settingsData';

const SIMULATED_LATENCY_MS = 200;
const delay = (ms = SIMULATED_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

let availabilityStore = DEFAULT_AVAILABILITY;
let notificationStore = { ...DEFAULT_NOTIFICATION_SETTINGS };
let emergencyPrefsStore = { ...DEFAULT_EMERGENCY_PREFERENCES };
let interfacePrefsStore = { ...DEFAULT_INTERFACE_PREFERENCES };
let shareLocationStore = DEFAULT_SHARE_LOCATION;

/** Responder profile. Replace with real auth/backend profile data once login exists. */
export async function fetchProfile() {
  await delay();
  return { ...MOCK_PROFILE, unitName: MOCK_TEAM.unitName };
}

export async function fetchAvailability() {
  await delay(120);
  return availabilityStore;
}
export async function updateAvailability(status) {
  await delay(120);
  availabilityStore = status;
  return availabilityStore;
}

export async function fetchNotificationSettings() {
  await delay(120);
  return { ...notificationStore };
}
/** Flips a single toggle by key and returns the full updated settings object. */
export async function updateNotificationSetting(key, value) {
  await delay(120);
  notificationStore = { ...notificationStore, [key]: value };
  return { ...notificationStore };
}

export async function fetchEmergencyPreferences() {
  await delay(120);
  return { ...emergencyPrefsStore };
}
export async function updateEmergencyPreferences(patch) {
  await delay(200);
  emergencyPrefsStore = { ...emergencyPrefsStore, ...patch };
  return { ...emergencyPrefsStore };
}

export async function fetchInterfacePreferences() {
  await delay(120);
  return { ...interfacePrefsStore };
}
export async function updateInterfacePreferences(patch) {
  await delay(120);
  interfacePrefsStore = { ...interfacePrefsStore, ...patch };
  return { ...interfacePrefsStore };
}

export async function fetchShareLocationPreference() {
  await delay(120);
  return shareLocationStore;
}
export async function updateShareLocationPreference(value) {
  await delay(120);
  shareLocationStore = value;
  return shareLocationStore;
}
