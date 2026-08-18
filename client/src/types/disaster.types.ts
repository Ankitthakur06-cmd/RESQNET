import type { GeoPolygon } from "./map.types";

export type RiskLevel = "LOW" | "MODERATE" | "HIGH" | "SEVERE";

/** A flood-risk zone rendered as a polygon layer on the disaster map. */
export interface DisasterRisk {
  id: string;
  areaName: string;
  riskLevel: RiskLevel;
  geometry: GeoPolygon;
  updatedAt: string;
}

/** A confirmed/reported affected area, distinct from a predicted risk zone. */
export interface AffectedArea {
  id: string;
  areaName: string;
  description?: string;
  geometry: GeoPolygon;
  peopleAffectedEstimate?: number;
  reportedAt: string;
}
