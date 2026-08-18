import type { DisasterRisk } from "../../types";

/**
 * Placeholder risk polygons only — small, clearly-fake bounding boxes
 * near the default map center. NOT sourced from any real flood
 * model. Swap for `disasterApi.getRiskLayers()` once the AI service
 * is wired in.
 */
export const mockDisasterRisks: DisasterRisk[] = [
  {
    id: "risk-mock-1",
    areaName: "Riverside Ward (sample)",
    riskLevel: "HIGH",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [88.35, 22.58],
          [88.37, 22.58],
          [88.37, 22.6],
          [88.35, 22.6],
          [88.35, 22.58],
        ],
      ],
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: "risk-mock-2",
    areaName: "Lowland District (sample)",
    riskLevel: "MODERATE",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [88.38, 22.55],
          [88.4, 22.55],
          [88.4, 22.57],
          [88.38, 22.57],
          [88.38, 22.55],
        ],
      ],
    },
    updatedAt: new Date().toISOString(),
  },
];
