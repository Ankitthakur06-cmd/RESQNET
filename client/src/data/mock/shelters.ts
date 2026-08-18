import type { Shelter } from "../../types";

/** Placeholder shelter/hospital pins. Swap for `shelterApi.getShelters()` later. */
export const mockShelters: Shelter[] = [
  {
    id: "shelter-mock-1",
    name: "Community Relief Center (sample)",
    type: "SHELTER",
    lat: 22.585,
    lng: 88.365,
    capacity: 200,
    currentOccupancy: 40,
    isOperational: true,
  },
  {
    id: "shelter-mock-2",
    name: "District General Hospital (sample)",
    type: "HOSPITAL",
    lat: 22.578,
    lng: 88.372,
    contactPhone: "000-000-0000",
    isOperational: true,
  },
];
