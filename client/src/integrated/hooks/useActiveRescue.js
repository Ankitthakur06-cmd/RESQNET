import { useEffect, useState } from "react";
import sosService from "../services/sosService";
import facilityService from "../services/facilityService";
import { haversineDistanceKm, estimateEtaMinutes } from "../utils/geo";

// -----------------------------------------------------------------------
// useActiveRescue — loads the current user's in-progress SOS (if any),
// its assigned team, and a road route between them.
//
// Extracted from the old ActiveRescueCard so the Dashboard's Live
// Response Data strip (distance/ETA/nearest-unit numbers) and the Live
// Situational Map (route + markers) share a single fetch/compute instead
// of duplicating this logic in two places.
// -----------------------------------------------------------------------

const ACTIVE_STATUSES = ["TEAM ASSIGNED", "EN ROUTE", "RESCUE IN PROGRESS"];

// Free, no-API-key OSRM demo routing server — road-following route,
// distance, and duration. Falls back to a straight-line haversine
// estimate if this is unreachable (offline, rate-limited, etc).
const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";

async function fetchRoadRoute(from, to) {
  const url = `${OSRM_URL}/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("OSRM request failed");
  const data = await res.json();
  const route = data.routes?.[0];
  if (!route) throw new Error("No route returned");
  return {
    coords: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distanceKm: route.distance / 1000,
    durationMin: Math.round(route.duration / 60),
  };
}

export default function useActiveRescue() {
  const [status, setStatus] = useState("loading"); // loading | ready | empty | error
  const [rescue, setRescue] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [route, setRoute] = useState(null); // { coords, distanceKm, durationMin, source }

  useEffect(() => {
    let mounted = true;

    async function load() {
      setStatus("loading");
      try {
        // Sourced from the current user's own SOS records (My SOS) rather
        // than the ops-wide getAllSOS() — this demos what a citizen would
        // see about their own active rescue on their Dashboard.
        const [mySOS, allFacilities] = await Promise.all([
          sosService.getMySOS(),
          facilityService.getFacilities(),
        ]);
        if (!mounted) return;

        const active = mySOS.find(
          (s) => ACTIVE_STATUSES.includes(s.status) && s.assignedTeam?.latitude != null
        );

        setFacilities(allFacilities);

        if (!active) {
          setStatus("empty");
          return;
        }

        setRescue(active);

        const from = active.location;
        const to = active.assignedTeam;

        try {
          const road = await fetchRoadRoute(from, to);
          if (!mounted) return;
          setRoute({ ...road, source: "road" });
        } catch (err) {
          console.warn("OSRM routing unavailable, falling back to straight-line estimate", err);
          if (!mounted) return;
          const distanceKm = haversineDistanceKm(
            { latitude: from.latitude, longitude: from.longitude },
            { latitude: to.latitude, longitude: to.longitude }
          );
          setRoute({
            coords: [
              [from.latitude, from.longitude],
              [to.latitude, to.longitude],
            ],
            distanceKm,
            durationMin: estimateEtaMinutes(distanceKm),
            source: "estimate",
          });
        }

        setStatus("ready");
      } catch (err) {
        console.error(err);
        if (mounted) setStatus("error");
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return { status, rescue, facilities, route };
}
