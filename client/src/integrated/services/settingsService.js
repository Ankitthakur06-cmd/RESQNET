// -----------------------------------------------------------------------
// settingsService — user profile (read-only here) and notification
// preferences (read/write, persisted per mock user).
//
// UI components must not touch localStorage directly — same pattern as
// sosService. When real authentication/backend exists, getProfile() and
// getNotificationPrefs()/updateNotificationPrefs() are the two functions
// to repoint at real endpoints; nothing else should need to change.
// -----------------------------------------------------------------------

import { currentUser } from "../data/mockUser";

const PREFS_KEY = `bhairavx_notification_prefs_${currentUser.id}`;

const DEFAULT_PREFS = {
  emergencyAlertsForMyArea: true,
  sosStatusUpdates: true,
  generalAnnouncements: false,
};

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const settingsService = {
  // Currently backed by the mock user object. Swap this for a real
  // `GET /api/users/me` call once authentication exists.
  async getProfile() {
    await delay();
    return { ...currentUser };
  },

  async getNotificationPrefs() {
    await delay();
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch (e) {
      console.error("settingsService: failed to read prefs, using defaults", e);
      return { ...DEFAULT_PREFS };
    }
  },

  async updateNotificationPrefs(prefs) {
    await delay();
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.error("settingsService: failed to save prefs", e);
      throw e;
    }
    return prefs;
  },
};

export default settingsService;
