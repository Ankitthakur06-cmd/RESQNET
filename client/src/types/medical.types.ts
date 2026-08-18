/**
 * IMPORTANT: RESQNET never generates or invents medical content.
 * Every `MedicalInformation` record must originate from a verified
 * source (e.g. WHO, NDMA, Red Cross, MoHFW) and carry that
 * provenance with it. The UI layer should refuse to render medical
 * guidance that lacks `sourceName` + `sourceUrl` + `lastVerifiedAt`.
 */
export type MedicalInfoCategory = "FIRST_AID" | "EMERGENCY_INSTRUCTIONS" | "SUPPLY_INFORMATION";

export interface MedicalInformation {
  id: string;
  category: MedicalInfoCategory;
  title: string;
  content: string;
  warnings?: string[];
  sourceName: string;
  sourceUrl: string;
  lastVerifiedAt: string;
}
