/**
 * User-selected emergency severity. Naming stays literal
 * (LEVEL_1..LEVEL_4) so it maps 1:1 onto whatever the backend
 * eventually persists, while the UI is free to label each level
 * however is clearest ("Assistance", "Critical", etc. — see
 * utils/constants.ts).
 */
export type SOSLevel = "LEVEL_1" | "LEVEL_2" | "LEVEL_3" | "LEVEL_4";

/**
 * Backend response/operational status for an SOS incident (matches
 * server's SOSStatus in prisma/schema.prisma exactly). This is NOT
 * the delivery lifecycle of a single submission attempt — that's
 * `SOSDeliveryStatus` below.
 */
export type SOSStatus = "PENDING" | "ASSIGNED" | "EN_ROUTE" | "ON_SCENE" | "RESOLVED";

/**
 * UI-facing delivery lifecycle for a single SOS submission attempt —
 * distinct from `SOSStatus` above, which is the backend's lifecycle
 * for an already-created SOSRequest. This tracks the send itself:
 * picking a level, confirming, the network round trip, and the
 * outcome. QUEUED is reserved for future offline/store-and-forward
 * support and is not wired up yet — do not implement queueing logic
 * against it in this phase.
 */
export type SOSDeliveryStatus =
  | "IDLE"
  | "CONFIRMING"
  | "SENDING"
  | "SENT"
  | "ACKNOWLEDGED"
  | "FAILED"
  | "QUEUED";

export interface SOSRequest {
  id: string;
  userId: string;
  level: SOSLevel;
  /**
   * Optional — a citizen must not be prevented from sending an SOS
   * solely because browser geolocation is unavailable (see
   * pages/SOSPage.tsx). Naming matches the existing UserLocation
   * convention (map.types.ts: accuracyMeters/capturedAt) rather than
   * inventing new terms for the same concept.
   */
  lat?: number;
  lng?: number;
  locationAccuracyMeters?: number;
  locationCapturedAt?: string;
  peopleCount: number;
  medicalRequirement: boolean;
  medicalNotes?: string;
  evacuationRequired: boolean;
  status: SOSStatus;
  createdAt: string;
  updatedAt: string;
  assignedRescueTeamName?: string;
  assignedTeamNumber?: string;
  assignedAt?: string;
  resolvedAt?: string;
}

/** Minimal citizen identifier for operational (rescue) UI — never email or other private fields. */
export interface SOSCitizenRef {
  id: string;
  name: string;
  phone?: string;
}

/** Rescue-team queue row — GET /sos/active. */
export interface SOSQueueItem {
  id: string;
  level: SOSLevel;
  emergencyType: string;
  status: SOSStatus;
  lat?: number;
  lng?: number;
  locationAccuracyMeters?: number;
  locationCapturedAt?: string;
  createdAt: string;
  citizen: SOSCitizenRef;
  assignedRescueTeamId?: string;
  assignedAt?: string;
}

/** Rescue-team detail view — GET /sos/:id, POST /sos/:id/assign, PATCH /sos/:id/status. */
export interface SOSDetailRecord extends SOSQueueItem {
  updatedAt: string;
  resolvedAt?: string;
  peopleCount: number;
  medicalRequirement: boolean;
  medicalNotes?: string;
  evacuationRequired: boolean;
}

/** Statuses a rescue team member may explicitly move an incident to via PATCH /sos/:id/status. */
export type SOSUpdatableStatus = "EN_ROUTE" | "ON_SCENE" | "RESOLVED";
