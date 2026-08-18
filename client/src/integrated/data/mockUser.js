// Temporary mock "logged-in" user. There is no auth system yet.
// When real authentication exists, replace the contents of this file
// (or the hook that reads it) — nothing else in the SOS module should
// need to change, since components only ever import `currentUser`.

export const currentUser = {
  id: "USER-001",
  name: "Demo User",
  phone: "9876543210",
  email: "demo.user@bhairavx.app",
  location: "Mango, Jamshedpur",
};

// A second mock user, used only to seed demo data in sosService so the
// "My SOS shows only my incidents" behavior is actually visible/testable.
export const otherMockUser = {
  id: "USER-002",
  name: "Other Citizen",
  phone: "9123456780",
};
