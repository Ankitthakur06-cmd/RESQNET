/**
 * missionStatsService — pure calculations over mission records. No fetch,
 * no React, no random numbers. Every KPI on the Response History page is
 * produced by a function in this file, run against real mission records
 * (currently mock ones — see the note in responseHistoryService.js).
 */
import { minutesSince } from './timeService';

function minutesBetween(startIso, endIso) {
  if (!startIso || !endIso) return null;
  return minutesSince(startIso, new Date(endIso));
}

/** SOS creation -> responder acknowledgement. */
export function getResponseMinutes(mission) {
  return minutesBetween(mission.timestamps?.sosCreatedAt, mission.timestamps?.acknowledgedAt);
}

/** Dispatch -> arrival at incident. */
export function getArrivalMinutes(mission) {
  return minutesBetween(mission.timestamps?.dispatchedAt, mission.timestamps?.arrivedAt);
}

/** Arrival -> mission completion. */
export function getRescueMinutes(mission) {
  return minutesBetween(mission.timestamps?.arrivedAt, mission.timestamps?.completedAt);
}

function average(numbers) {
  const valid = numbers.filter((n) => n !== null && n !== undefined && !Number.isNaN(n));
  if (valid.length === 0) return null;
  return valid.reduce((sum, n) => sum + n, 0) / valid.length;
}

/** Response Overview KPI cards. */
export function computeOverview(missions) {
  const total = missions.length;
  const completed = missions.filter((m) => m.status === 'COMPLETED').length;
  const critical = missions.filter((m) => m.severity === 'CRITICAL').length;
  const avgResponseMin = average(missions.map(getResponseMinutes));
  const avgArrivalMin = average(missions.map(getArrivalMinutes));
  const peopleAssisted = missions.reduce((sum, m) => sum + (m.peopleAssisted || 0), 0);

  return { total, completed, critical, avgResponseMin, avgArrivalMin, peopleAssisted };
}

/** Response Performance section. */
export function computePerformance(missions) {
  const avgResponseMin = average(missions.map(getResponseMinutes));
  const avgArrivalMin = average(missions.map(getArrivalMinutes));

  // Completion rate: completed ÷ assigned (i.e. every mission that wasn't
  // cancelled counts as "assigned"), per the spec's definition.
  const assigned = missions.filter((m) => m.status !== 'CANCELLED').length;
  const completed = missions.filter((m) => m.status === 'COMPLETED').length;
  const completionRatePct = assigned > 0 ? (completed / assigned) * 100 : null;

  const criticalMissions = missions.filter((m) => m.severity === 'CRITICAL');
  const criticalAvgResponseMin = average(criticalMissions.map(getResponseMinutes));

  return {
    avgResponseMin,
    avgArrivalMin,
    completionRatePct,
    critical: { count: criticalMissions.length, avgResponseMin: criticalAvgResponseMin },
  };
}

const OUTCOME_LABELS = {
  SUCCESSFULLY_COMPLETED: 'Successfully Completed',
  ASSISTED_TRANSFERRED: 'Assisted / Transferred',
  ESCALATED: 'Escalated',
  CANCELLED: 'Cancelled',
};

/** Mission Outcomes breakdown. */
export function computeOutcomeBreakdown(missions) {
  const counts = { SUCCESSFULLY_COMPLETED: 0, ASSISTED_TRANSFERRED: 0, ESCALATED: 0, CANCELLED: 0 };
  missions.forEach((m) => {
    if (m.outcome && counts[m.outcome] !== undefined) counts[m.outcome] += 1;
  });
  return Object.entries(counts).map(([key, count]) => ({ key, label: OUTCOME_LABELS[key], count }));
}

/** Field Contribution — tallies of what was actually used/reported in the field. */
export function computeFieldContribution(missions) {
  const peopleAssisted = missions.reduce((sum, m) => sum + (m.peopleAssisted || 0), 0);
  const resourcesUsedCount = missions.reduce((sum, m) => sum + (m.resourcesUsed?.length || 0), 0);
  const obstaclesReportedCount = missions.reduce((sum, m) => sum + (m.obstaclesReported?.length || 0), 0);
  const assistanceRequestsCount = missions.reduce((sum, m) => sum + (m.assistanceRequested?.length || 0), 0);
  const missionsCount = missions.length;

  return { peopleAssisted, resourcesUsedCount, obstaclesReportedCount, assistanceRequestsCount, missionsCount };
}
