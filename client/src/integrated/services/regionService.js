// -----------------------------------------------------------------------
// regionService — situational-awareness region/severity data shown in the
// Disaster-Affected Regions panel.
//
// Frontend-only for this MVP (no backend yet), but structured as records
// a real API would return, and accessed only through this function —
// never read directly by components — so swapping this for a real
// `GET /api/regions` call later doesn't touch the Dashboard UI. Backed by
// the same centralized mockOpsMetrics dataset the KPI cards and map read
// from, so region counts never contradict the rest of the dashboard.
// -----------------------------------------------------------------------

import { disasterRegions } from "../data/mockOpsMetrics";

function delay(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const regionService = {
  async getRegions() {
    await delay();
    return disasterRegions;
  },
};

export default regionService;
