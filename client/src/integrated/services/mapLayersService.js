// -----------------------------------------------------------------------
// mapLayersService — non-marker overlay layers for the Live Situational
// Map: disaster-zone circles and blocked-route lines.
//
// Frontend-only for this MVP, accessed only through this function so a
// real `GET /api/map/zones` / `GET /api/map/blocked-routes` can replace
// the body later without touching OperationalMap or its callers. Zones
// are derived from the same disasterRegions records the regions panel
// uses, so the map and the panel never disagree about which areas are
// affected.
// -----------------------------------------------------------------------

import { disasterRegions, SEVERITY_RADIUS_M, blockedRoutes } from "../data/mockOpsMetrics";

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const mapLayersService = {
  async getDisasterZones() {
    await delay();
    return disasterRegions.map((r) => ({
      id: r.id,
      name: r.name,
      severity: r.severity,
      center: r.center,
      radiusM: SEVERITY_RADIUS_M[r.severity] || 600,
    }));
  },

  async getBlockedRoutes() {
    await delay();
    return blockedRoutes;
  },
};

export default mapLayersService;
