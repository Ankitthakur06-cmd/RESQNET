import type { SOSRequest, User } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import type { CreateSOSInputBody } from "../utils/validation.js";
import {
  SOS_STATUS_TRANSITIONS,
  type SOSDetailRecord,
  type SOSQueueItem,
  type SOSRecord,
  type SOSStatus,
} from "../types/sos.types.js";

type SOSWithCitizen = SOSRequest & { citizen: User | null };

/** Never leak more of the citizen than an operational identifier needs. */
function toCitizenRef(citizen: User | null, citizenId: string | null) {
  if (!citizen) {
    // citizenId set but citizen no longer exists (deleted account), or
    // no citizenId at all (not reachable in this milestone — see
    // schema.prisma's comment on why citizenId is nullable).
    return { id: citizenId ?? "unknown", name: "Unknown citizen" };
  }
  return {
    id: citizen.id,
    name: citizen.name,
    phone: citizen.phone ?? undefined,
  };
}

/** Full record shape returned to the citizen who created the SOS. */
function toSOSRecord(record: SOSRequest & { assignedRescueTeam?: User | null }): SOSRecord {
  return {
    id: record.id,
    userId: record.citizenId ?? "unknown",
    level: record.severity,
    status: record.status,
    peopleCount: record.peopleCount,
    medicalRequirement: record.medicalRequirement,
    medicalNotes: record.medicalNotes ?? undefined,
    evacuationRequired: record.evacuationRequired,
    lat: record.latitude ?? undefined,
    lng: record.longitude ?? undefined,
    locationAccuracyMeters: record.locationAccuracy ?? undefined,
    locationCapturedAt: record.locationTimestamp?.toISOString(),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    assignedRescueTeamName: record.assignedRescueTeam?.name,
    assignedTeamNumber: record.assignedRescueTeam?.teamNumber ?? undefined,
    assignedAt: record.assignedAt?.toISOString(),
    resolvedAt: record.resolvedAt?.toISOString(),
  };
}

function toQueueItem(record: SOSWithCitizen): SOSQueueItem {
  return {
    id: record.id,
    level: record.severity,
    emergencyType: record.emergencyType,
    status: record.status,
    lat: record.latitude ?? undefined,
    lng: record.longitude ?? undefined,
    locationAccuracyMeters: record.locationAccuracy ?? undefined,
    locationCapturedAt: record.locationTimestamp?.toISOString(),
    createdAt: record.createdAt.toISOString(),
    citizen: toCitizenRef(record.citizen, record.citizenId),
    assignedRescueTeamId: record.assignedRescueTeamId ?? undefined,
    assignedAt: record.assignedAt?.toISOString(),
  };
}

function toDetailRecord(record: SOSWithCitizen): SOSDetailRecord {
  return {
    ...toQueueItem(record),
    updatedAt: record.updatedAt.toISOString(),
    resolvedAt: record.resolvedAt?.toISOString(),
    peopleCount: record.peopleCount,
    medicalRequirement: record.medicalRequirement,
    medicalNotes: record.medicalNotes ?? undefined,
    evacuationRequired: record.evacuationRequired,
  };
}

export const sosService = {
  /**
   * Creates an SOS for the authenticated citizen. Location is
   * optional (Part 13) — never fabricated, never required. Returns
   * only after the record actually exists in PostgreSQL, so a
   * caller can never claim delivery that didn't happen (Part 5.7).
   */
  async createSOS(citizenId: string, input: CreateSOSInputBody): Promise<SOSRecord> {
    const created = await prisma.sOSRequest.create({
      data: {
        citizenId,
        severity: input.level,
        peopleCount: input.peopleCount,
        medicalRequirement: input.medicalRequirement,
        medicalNotes: input.medicalNotes,
        evacuationRequired: input.evacuationRequired,
        latitude: input.lat,
        longitude: input.lng,
        locationAccuracy: input.locationAccuracyMeters,
        locationTimestamp: input.locationCapturedAt ? new Date(input.locationCapturedAt) : undefined,
      },
    });

    return toSOSRecord(created);
  },

  /** SOS records belonging to the authenticated citizen. */
  async getMine(citizenId: string): Promise<SOSRecord[]> {
    const records = await prisma.sOSRequest.findMany({
      where: { citizenId },
      orderBy: { createdAt: "desc" },
      include: { assignedRescueTeam: true },
    });
    return records.map(toSOSRecord);
  },

  /**
   * Active (non-resolved) SOS queue for rescue teams, ordered by
   * priority: severity first (LEVEL_4 highest — relies on the
   * declared enum order in schema.prisma matching LEVEL_1..LEVEL_4,
   * since Postgres native enums sort by declaration order), then
   * age (oldest first) within the same severity. Deliberately not a
   * more elaborate scoring system — see project brief Part 6.
   */
  async getActiveQueue(): Promise<SOSQueueItem[]> {
    const records = await prisma.sOSRequest.findMany({
      where: { status: { not: "RESOLVED" } },
      orderBy: [{ severity: "desc" }, { createdAt: "asc" }],
      include: { citizen: true },
    });

    return records.map(toQueueItem);
  },

  async getById(id: string): Promise<SOSDetailRecord> {
    const record = await prisma.sOSRequest.findUnique({
      where: { id },
      include: { citizen: true },
    });
    if (!record) {
      throw AppError.notFound("SOS record not found.", "SOS_NOT_FOUND");
    }
    return toDetailRecord(record);
  },

  /**
   * A RESCUE_TEAM member assigns an unassigned (PENDING) SOS to
   * themselves. No multi-team dispatch, no automatic assignment —
   * see project brief Part 8.
   */
  async assignToSelf(id: string, rescueTeamId: string): Promise<SOSDetailRecord> {
    const existing = await prisma.sOSRequest.findUnique({ where: { id } });
    if (!existing) {
      throw AppError.notFound("SOS record not found.", "SOS_NOT_FOUND");
    }
    if (existing.status !== "PENDING") {
      throw AppError.conflict(
        "This SOS has already been assigned or is no longer active.",
        "SOS_NOT_ASSIGNABLE",
      );
    }

    const updated = await prisma.sOSRequest.update({
      where: { id },
      data: {
        status: "ASSIGNED",
        assignedRescueTeamId: rescueTeamId,
        assignedAt: new Date(),
      },
      include: { citizen: true },
    });

    return toDetailRecord(updated);
  },

  /**
   * Updates response status along the fixed state machine
   * (ASSIGNED -> EN_ROUTE -> ON_SCENE -> RESOLVED). Only the rescue
   * team member the incident is assigned to may update it — see
   * project brief Part 9 and Part 15 ("Never trust a role supplied
   * by the frontend request body" / no cross-team modification).
   */
  async updateStatus(id: string, rescueTeamId: string, nextStatus: SOSStatus): Promise<SOSDetailRecord> {
    const existing = await prisma.sOSRequest.findUnique({ where: { id } });
    if (!existing) {
      throw AppError.notFound("SOS record not found.", "SOS_NOT_FOUND");
    }
    if (existing.assignedRescueTeamId !== rescueTeamId) {
      throw AppError.forbidden(
        "You can only update SOS incidents assigned to you.",
        "NOT_ASSIGNED_TO_YOU",
      );
    }

    const allowedNext = SOS_STATUS_TRANSITIONS[existing.status as SOSStatus];
    if (!allowedNext.includes(nextStatus)) {
      throw AppError.badRequest(
        `Cannot move an SOS from ${existing.status} to ${nextStatus}.`,
        "INVALID_STATUS_TRANSITION",
      );
    }

    const updated = await prisma.sOSRequest.update({
      where: { id },
      data: {
        status: nextStatus,
        resolvedAt: nextStatus === "RESOLVED" ? new Date() : undefined,
      },
      include: { citizen: true },
    });

    return toDetailRecord(updated);
  },
};
