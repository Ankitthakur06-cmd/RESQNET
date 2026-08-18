/**
 * geoService — pure location/distance math. No UI, no mock data, no fetch.
 */

const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Great-circle (haversine) distance in kilometers between two coordinates.
 * Used as: (a) the fallback distance when routing is unavailable, and
 * (b) the base for sorting/filtering nearby SOS/units.
 */
export function haversineDistanceKm(from, to) {
  if (!from || !to) return null;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistanceKm(km) {
  if (km === null || km === undefined || Number.isNaN(km)) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/** Sort helper: severity rank (lower = more urgent) used for pending SOS ordering. */
export const SEVERITY_RANK = { CRITICAL: 0, HIGH: 1, MODERATE: 2, LOW: 3 };
