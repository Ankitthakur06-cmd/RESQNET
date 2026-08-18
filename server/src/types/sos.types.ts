/**
 * Mirrors client/src/types/sos.types.ts for the pieces the backend
 * owns. Kept as a separate, independently-maintained copy (frontend
 * and backend are separate deployables) but must stay shape-
 * compatible with it — see the DTO mapping notes in sosService.ts,
 * which translates DB field names (severity, citizenId, latitude,
 * longitude) to the frontend's already-established wire field names
 * (level, userId, lat, lng) rather than renaming either side.
 */
export type SOSLevel = "LEVEL_1" | "LEVEL_2" | "LEVEL_3" | "LEVEL_4";

/**
 * Response/operational status. NOT the same concept as the
 * frontend-only SOSDeliveryStatus (a single submission attempt's
 * lifecycle) — see prisma/schema.prisma's SOSStatus doc comment.
 */
export type SOSStatus = "PENDING" | "ASSIGNED" | "EN_ROUTE" | "ON_SCENE" | "RESOLVED";

export const SOS_STATUS_TRANSITIONS: Record<SOSStatus, SOSStatus[]> = {
  PENDING: [], // PENDING -> ASSIGNED happens only via the assign endpoint, not a status update.
  ASSIGNED: ["EN_ROUTE"],
  EN_ROUTE: ["ON_SCENE"],
  ON_SCENE: ["RESOLVED"],
  RESOLVED: [],
};

/** Minimal citizen identifier for operational (rescue) UI — never email or other private fields. */
export interface SOSCitizenRef {
  id: string;
  name: string;
  phone?: string;
}

export interface CreateSOSInput {
  level: SOSLevel;
  peopleCount: number;
  medicalRequirement: boolean;
  medicalNotes?: string;
  evacuationRequired: boolean;
  lat?: number;
  lng?: number;
  locationAccuracyMeters?: number;
  locationCapturedAt?: string;
}

/** Full record returned to the citizen who created it (POST /sos response). */
export interface SOSRecord {
  id: string;
  userId: string;
  level: SOSLevel;
  status: SOSStatus;
  peopleCount: number;
  medicalRequirement: boolean;
  medicalNotes?: string;
  evacuationRequired: boolean;
  lat?: number;
  lng?: number;
  locationAccuracyMeters?: number;
  locationCapturedAt?: string;
  createdAt: string;
  updatedAt: string;
  assignedRescueTeamName?: string;
  assignedTeamNumber?: string;
  assignedAt?: string;
  resolvedAt?: string;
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

export const SOS_LEVELS: SOSLevel[] = ["LEVEL_1", "LEVEL_2", "LEVEL_3", "LEVEL_4"];
