import type { GeoPolygon, Shelter } from "../types";

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Great-circle ("as the crow flies") distance between two lat/lng
 * points, in meters.
 *
 * IMPORTANT: this is NOT a road/route distance. It ignores roads,
 * terrain, flooding, and blockages entirely. Do not present this
 * value as travel distance, ETA, or a "safe route" — it exists only
 * to rank shelters by rough proximity until real routing (Section 9
 * of the Phase 2 brief) is implemented.
 */
export function haversineDistanceMeters(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_METERS * c;
}

export interface NearestShelterResult {
  shelter: Shelter;
  straightLineDistanceMeters: number;
}

/**
 * Picks the closest operational SHELTER by straight-line distance
 * only. Hospitals are deliberately excluded — they stay visible on
 * the map, but must never be surfaced as the "nearest shelter"
 * recommendation. Non-operational shelters are excluded since
 * directing someone to a closed shelter during an emergency would be
 * actively harmful. Returns null if there is nothing eligible.
 */
export function findNearestShelter(
  from: { lat: number; lng: number },
  shelters: Shelter[],
): NearestShelterResult | null {
  const eligible = shelters.filter(
    (shelter) => shelter.isOperational && shelter.type === "SHELTER",
  );
  if (eligible.length === 0) {
    return null;
  }

  let nearest = eligible[0];
  let nearestDistance = haversineDistanceMeters(from, nearest);

  for (const shelter of eligible.slice(1)) {
    const distance = haversineDistanceMeters(from, shelter);
    if (distance < nearestDistance) {
      nearest = shelter;
      nearestDistance = distance;
    }
  }

  return { shelter: nearest, straightLineDistanceMeters: nearestDistance };
}

/** Formats a meter distance for display, switching to km past 1000m. */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Converts a GeoJSON-order Polygon (`[lng, lat]` rings) into
 * Leaflet's expected `[lat, lng]` ring order. Leaflet's `Polygon`
 * accepts an array of rings, so this returns all rings rather than
 * assuming a single outer ring.
 */
export function polygonToLatLngRings(polygon: GeoPolygon): [number, number][][] {
  return polygon.coordinates.map((ring) => ring.map(([lng, lat]) => [lat, lng]));
}
