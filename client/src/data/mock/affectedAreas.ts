import type { AffectedArea } from "../../types";

/** Placeholder affected-area polygon. Swap for `disasterApi.getAffectedAreas()` later. */
export const mockAffectedAreas: AffectedArea[] = [
  {
    id: "affected-mock-1",
    areaName: "North Bank Colony (sample)",
    description: "Sample placeholder area for local development only.",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [88.36, 22.59],
          [88.372, 22.59],
          [88.372, 22.598],
          [88.36, 22.598],
          [88.36, 22.59],
        ],
      ],
    },
    peopleAffectedEstimate: 150,
    reportedAt: new Date().toISOString(),
  },
];
