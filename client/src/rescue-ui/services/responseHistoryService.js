/**
 * responseHistoryService — THE SINGLE SEAM between the Response History
 * page and real data. Same pattern as `dataService.js` /
 * `commandCenterService.js`: the page calls `fetchMissionHistory()`, which
 * currently reads `src/mock/responseHistoryData.js` because no live
 * backend was available.
 *
 * TO CONNECT A REAL BACKEND: replace the body of `fetchMissionHistory`
 * with a real GET call that resolves to an array of mission records in
 * the same shape (see the JSDoc on MOCK_MISSION_HISTORY entries). Every
 * KPI/statistic on the page is calculated from whatever this returns via
 * `missionStatsService.js` — nothing else needs to change.
 */
import { MOCK_MISSION_HISTORY } from '../mock/responseHistoryData';

const SIMULATED_LATENCY_MS = 300;
const delay = (ms = SIMULATED_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

/** All past (and any still-in-progress) missions for the current rescue team member. */
export async function fetchMissionHistory() {
  await delay();
  return MOCK_MISSION_HISTORY.map((m) => ({ ...m }));
}
