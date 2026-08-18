/**
 * routingService — talks to OSRM (free, no API key) to get a real driving
 * route + duration between two points. This is the ONLY file that knows
 * about OSRM; swapping routing providers later means editing only this file.
 *
 * Public demo server used here (router.project-osrm.org) is fine for an MVP
 * / low-traffic use. For production, point OSRM_BASE_URL at a self-hosted
 * OSRM instance — no other code needs to change.
 */
import { haversineDistanceKm } from './geoService';

const OSRM_BASE_URL = 'https://router.project-osrm.org';

// Rough fallback average speed (km/h) for when OSRM is unreachable, used only
// to keep the UI operational — never presented as if it were routed data.
const FALLBACK_AVG_SPEED_KMH = 30;

/**
 * @param {{lat:number,lng:number}} from
 * @param {{lat:number,lng:number}} to
 * @returns {Promise<{distanceKm:number, durationMin:number, geometry:Array<[number,number]>|null, source:'osrm'|'fallback'}>}
 */
export async function getRoute(from, to) {
  if (!from || !to) {
    return { distanceKm: null, durationMin: null, geometry: null, source: 'fallback' };
  }

  const url = `${OSRM_BASE_URL}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OSRM responded ${res.status}`);
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route) throw new Error('OSRM returned no route');

    const geometry = route.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) ?? null;

    return {
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60,
      geometry,
      source: 'osrm',
    };
  } catch (err) {
    // Routing service unavailable — fall back to straight-line distance and
    // an estimated duration, clearly flagged via `source: 'fallback'` so the
    // UI can label it as an estimate rather than a routed ETA.
    const distanceKm = haversineDistanceKm(from, to);
    const durationMin = distanceKm != null ? (distanceKm / FALLBACK_AVG_SPEED_KMH) * 60 : null;
    return { distanceKm, durationMin, geometry: null, source: 'fallback' };
  }
}
