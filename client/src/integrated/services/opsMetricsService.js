// -----------------------------------------------------------------------
// opsMetricsService — command-center KPI snapshot (Active Incidents,
// Units Deployed, SOS Users Online) for the Dashboard.
//
// Frontend-only for this MVP, backed by the centralized mockOpsMetrics
// dataset so every component reading this — the KPI cards AND the Live
// Response Data strip — always agree on the same numbers. Swap the body
// of getKpiSnapshot() for a real `GET /api/metrics/summary` call later;
// callers only ever see { current, previous }, so nothing downstream
// needs to change.
// -----------------------------------------------------------------------

import { kpiSnapshot } from "../data/mockOpsMetrics";

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const opsMetricsService = {
  async getKpiSnapshot() {
    await delay();
    return kpiSnapshot;
  },
};

export default opsMetricsService;
