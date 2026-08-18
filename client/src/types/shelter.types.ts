export type ShelterType = "SHELTER" | "HOSPITAL";

export interface Shelter {
  id: string;
  name: string;
  type: ShelterType;
  lat: number;
  lng: number;
  address?: string;
  capacity?: number;
  currentOccupancy?: number;
  contactPhone?: string;
  isOperational: boolean;
}

/** A road segment the map may need to render as blocked/unsafe. */
export interface RoadSegment {
  id: string;
  name?: string;
  isBlocked: boolean;
  reason?: string;
}
