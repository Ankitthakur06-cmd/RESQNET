// -----------------------------------------------------------------------
// governmentUpdatesService — Alerts & Warnings / Public Advisories /
// Safety Guidelines shown on the Government Updates page.
//
// Frontend-only DEMO DATA for this MVP (see data/mockGovernmentUpdates.js
// for the "why" and the labelling requirement) — BhairavX has no live
// NDMA/SACHET, IMD, CWC, or INCOIS feed connected yet. Structured as
// records a real government feed would return, and only ever accessed
// through this service (same pattern as alertService/regionService), so
// wiring up a real feed later is a services-only change.
// -----------------------------------------------------------------------

import { governmentAlerts, governmentAdvisories, safetyGuidelines } from "../data/mockGovernmentUpdates";

function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const governmentUpdatesService = {
  async getAlerts() {
    await delay();
    return governmentAlerts;
  },
  async getAdvisories() {
    await delay();
    return governmentAdvisories;
  },
  async getGuidelines() {
    await delay();
    return safetyGuidelines;
  },
};

export default governmentUpdatesService;
