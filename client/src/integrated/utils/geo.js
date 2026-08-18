// Small geo helpers used as an MVP fallback when the OSRM routing API is
// unavailable (offline, rate-limited, etc). Kept isolated in one file so
// swapping in a different routing/distance provider later is a one-file
// change.

const EARTH_RADIUS_KM = 6371;
const AVG_RESPONSE_SPEED_KMPH = 30; // rough urban emergency-response speed

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Straight-line ("as the crow flies") distance in km between two
// {latitude, longitude} points.
export function haversineDistanceKm(a, b) {
  if (!a || !b || a.latitude == null || b.latitude == null) return null;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_KM * c;
}

// Rough ETA in minutes from a straight-line distance, used only when the
// OSRM road-routing API can't be reached. Real road distance/time from
// OSRM should always be preferred when available.
export function estimateEtaMinutes(distanceKm) {
  if (distanceKm == null) return null;
  return Math.round((distanceKm / AVG_RESPONSE_SPEED_KMPH) * 60);
}
