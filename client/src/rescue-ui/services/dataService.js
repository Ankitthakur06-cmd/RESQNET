/**
 * dataService — THE SINGLE SEAM between this dashboard and real data.
 *
 * No React component in this app reads data sources directly. Every component
 * calls a function from this file. The existing operational data sources
 * remain unchanged; pending SOS is read from the live RESQNET API so a
 * citizen-created incident is visible to the rescue dashboard after refresh.
 */
import {
  MOCK_TEAM,
  MOCK_NEARBY_UNITS,
  MOCK_HOSPITALS,
  MOCK_SHELTERS,
  MOCK_OBSTACLES,
} from '../mock/mockData';
import { sosApi } from '../../api/sosApi';

// In-memory store standing in for a database table, so obstacle submissions
// persist for the session and immediately show up on the map. Replace with
// a real POST /api/obstacles + refetch once a backend exists.
let obstaclesStore = [...MOCK_OBSTACLES];
let obstacleIdCounter = obstaclesStore.length + 1;

const SIMULATED_LATENCY_MS = 250;
const delay = (ms = SIMULATED_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

/** Current logged-in rescue team member's own unit + location. */
export async function fetchTeam() {
  await delay();
  return { ...MOCK_TEAM };
}

/** The operation currently assigned to this team, or null if none. */
export async function fetchActiveAssignment(rescueTeamId) {
  if (!rescueTeamId) return null;

  const response = await sosApi.getActiveSOSRequests();
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to load active SOS assignments.');
  }

  const assigned = response.data.find(
    (s) => s.assignedRescueTeamId === rescueTeamId && s.status !== 'RESOLVED',
  );

  if (!assigned) return null;

  const detail = await sosApi.getSOSById(assigned.id);
  if (!detail.success || !detail.data) {
    throw new Error(detail.error?.message || 'Unable to load SOS assignment details.');
  }

  return detail.data;
}

/** Other rescue units operating in the region. */
export async function fetchNearbyUnits() {
  await delay();
  return MOCK_NEARBY_UNITS.map((u) => ({ ...u }));
}

/** Unassigned SOS requests from the live RESQNET backend. */
export async function fetchPendingSOS() {
  const response = await sosApi.getActiveSOSRequests();

  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to load pending SOS.');
  }

  return response.data
    .filter((s) => s.status === 'PENDING')
    .map((s) => ({
      id: s.id,
      emergencyType: s.emergencyType || 'Other',
      severity:
        s.level === 'LEVEL_4'
          ? 'CRITICAL'
          : s.level === 'LEVEL_3'
            ? 'HIGH'
            : s.level === 'LEVEL_2'
              ? 'MODERATE'
              : 'LOW',
      location:
        typeof s.lat === 'number' && typeof s.lng === 'number'
          ? {
              lat: s.lat,
              lng: s.lng,
              address: `${s.lat.toFixed(4)}, ${s.lng.toFixed(4)}`,
            }
          : null,
      createdAt: s.createdAt,
      citizen: s.citizen,
      status: s.status,
    }));
}

export async function fetchActiveSOS() {
  const response = await sosApi.getActiveSOSRequests();
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to load active SOS.');
  }
  return response.data;
}

export async function fetchSOSDetail(id) {
  const response = await sosApi.getSOSById(id);
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to load SOS details.');
  }
  return response.data;
}

export async function assignSOS(id) {
  const response = await sosApi.assignSOS(id);
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to assign SOS.');
  }
  return response.data;
}

export async function updateSOSStatus(id, status) {
  const response = await sosApi.updateSOSStatus(id, status);
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Unable to update SOS status.');
  }
  return response.data;
}

export async function fetchHospitals() {
  await delay();
  return MOCK_HOSPITALS.map((h) => ({ ...h }));
}

export async function fetchShelters() {
  await delay();
  return MOCK_SHELTERS.map((s) => ({ ...s }));
}

export async function fetchObstacles() {
  await delay(150);
  return obstaclesStore.map((o) => ({ ...o }));
}

/**
 * Submit a new obstacle report. Returns the created record.
 * Replace with: POST /api/obstacles then return the server's response.
 */
export async function submitObstacle(obstacle) {
  await delay(500);

  if (!obstacle.type || !obstacle.description || obstacle.lat == null || obstacle.lng == null) {
    throw new Error('MISSING_REQUIRED_FIELDS');
  }

  const record = {
    id: `obs-${obstacleIdCounter++}`,
    type: obstacle.type,
    description: obstacle.description,
    lat: obstacle.lat,
    lng: obstacle.lng,
    address: obstacle.address || null,
    reportedBy: obstacle.reportedBy || MOCK_TEAM.unitName,
    reportedAt: new Date().toISOString(),
    status: 'ACTIVE',
  };

  obstaclesStore = [record, ...obstaclesStore];
  return { ...record };
}
