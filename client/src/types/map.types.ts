/**
 * Minimal GeoJSON-compatible geometry types. We deliberately don't
 * pull in the full `geojson` package for a hackathon MVP — these
 * cover what the disaster map needs (points + polygons) and remain
 * structurally compatible with real GeoJSON / Leaflet / the future
 * backend, so nothing has to change shape when we wire in real data.
 */
export interface GeoPoint {
  type: "Point";
  /** [longitude, latitude] — GeoJSON order, NOT lat/lng. */
  coordinates: [number, number];
}

export interface GeoPolygon {
  type: "Polygon";
  /** Array of linear rings, each ring an array of [lng, lat] pairs. */
  coordinates: number[][][];
}

export type GeoGeometry = GeoPoint | GeoPolygon;

export interface UserLocation {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt: string;
}

/** Placeholder for a future turn-by-turn / polyline route result. */
export interface RouteInfo {
  id: string;
  originLat: number;
  originLng: number;
  destinationLat: number;
  destinationLng: number;
  distanceMeters?: number;
  durationSeconds?: number;
  /** Encoded or GeoJSON LineString — finalized when routing is implemented. */
  geometry?: GeoGeometry;
  googleMapsUrl?: string;
}
