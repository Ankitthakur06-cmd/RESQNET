// -----------------------------------------------------------------------
// alertService — active emergency alerts shown from the top-bar bell.
//
// Frontend-only for this MVP. Structured as records a real alerts API
// would return; only accessed through this function so a real
// `GET /api/alerts` can replace the body later without touching the UI.
// -----------------------------------------------------------------------

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const ALERTS = [
  { id: "ALT-1", disasterType: "Flood Warning", location: "Mango region", severity: "HIGH", occurredAt: new Date(Date.now() - 1000 * 60 * 10).toISOString() },
  { id: "ALT-2", disasterType: "Road Blockage", location: "Kadma region", severity: "MEDIUM", occurredAt: new Date(Date.now() - 1000 * 60 * 25).toISOString() },
  { id: "ALT-3", disasterType: "Building Collapse Risk", location: "Sakchi region", severity: "CRITICAL", occurredAt: new Date(Date.now() - 1000 * 60 * 4).toISOString() },
];

const alertService = {
  async getActiveAlerts() {
    await delay();
    return ALERTS;
  },
};

export default alertService;
