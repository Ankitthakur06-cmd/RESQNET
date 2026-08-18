import type { Role, SOSLevel, SOSStatus, SOSUpdatableStatus } from "../types";

/** Human-facing labels for SOS severity, kept separate from the wire values. */
export const SOS_LEVEL_LABELS: Record<SOSLevel, string> = {
  LEVEL_1: "Assistance",
  LEVEL_2: "Urgent",
  LEVEL_3: "Critical",
  LEVEL_4: "Life Threatening",
};

/**
 * One-line description shown under each level in the SOS selector.
 * This is the user's own assessment of THEIR situation — it must
 * never be derived from or shown alongside area-wide disaster
 * severity, which is a separate concept (see DisasterRisk).
 */
export const SOS_LEVEL_DESCRIPTIONS: Record<SOSLevel, string> = {
  LEVEL_1: "You need help, but it isn't an immediate danger to life.",
  LEVEL_2: "You need urgent assistance as soon as possible.",
  LEVEL_3: "You are in serious, immediate danger.",
  LEVEL_4: "Your life is in immediate danger right now.",
};

/** Traffic-scale color token per SOS level, matched to index.css theme tokens. */
export const SOS_LEVEL_COLOR: Record<SOSLevel, string> = {
  LEVEL_1: "var(--color-safe-600)",
  LEVEL_2: "var(--color-warn-600)",
  LEVEL_3: "var(--color-critical-600)",
  LEVEL_4: "var(--color-critical-700)",
};

export const ROLE_LABELS: Record<Role, string> = {
  CITIZEN: "Citizen",
  RESCUE_TEAM: "Rescue Team",
};

/** Human-facing labels for an SOS incident's operational status (rescue-team view). */
export const SOS_STATUS_LABELS: Record<SOSStatus, string> = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  EN_ROUTE: "En Route",
  ON_SCENE: "On Scene",
  RESOLVED: "Resolved",
};

/**
 * Badge tone per status. PENDING reads as critical/unassigned to
 * draw attention; RESOLVED reads as safe/done. Kept as its own map
 * (not derived from SOS_LEVEL_COLOR) since status and severity are
 * different concepts — see sos.types.ts's SOSStatus doc comment.
 */
export const SOS_STATUS_BADGE_TONE: Record<
  SOSStatus,
  "neutral" | "info" | "safe" | "warning" | "critical"
> = {
  PENDING: "critical",
  ASSIGNED: "info",
  EN_ROUTE: "info",
  ON_SCENE: "warning",
  RESOLVED: "safe",
};

/**
 * Mirrors the backend's SOS_STATUS_TRANSITIONS (server/src/types/sos.types.ts)
 * for UI purposes only — which single "advance to next status" action
 * to offer a rescue-team member for a given current status. This is a
 * UX convenience, not an authorization boundary: the backend enforces
 * the real state machine and rejects anything else regardless of what
 * the UI offers.
 */
export const SOS_NEXT_STATUS: Partial<Record<SOSStatus, SOSUpdatableStatus>> = {
  ASSIGNED: "EN_ROUTE",
  EN_ROUTE: "ON_SCENE",
  ON_SCENE: "RESOLVED",
};

/** Default map center — used until real geolocation/backend data is wired in. */
export const DEFAULT_MAP_CENTER = { lat: 22.5726, lng: 88.3639 }; // Placeholder (Kolkata)
export const DEFAULT_MAP_ZOOM = 11;
