/**
 * MOCK / DEMO DATA — clearly separated from real data.
 *
 * This file exists ONLY because a live RESQNET backend/API was not available
 * in this environment. Nothing here should be imported directly by UI
 * components — everything goes through `src/services/dataService.js`, which
 * is the single seam to swap in real endpoints later (see that file's
 * top comment for exactly what to change).
 *
 * All coordinates are real Jamshedpur-area lat/lngs so the map and routing
 * calculations behave like a real deployment.
 */

// Rescue team member's own unit (the person using this dashboard)
export const MOCK_TEAM = {
  unitId: 'RESQ-07',
  unitName: 'RESQ Unit 07',
  lat: 22.8046,
  lng: 86.2029,
};

// The operation currently assigned to this team. Set to `null` to see the
// "No active assignment" empty state.
export const MOCK_ACTIVE_ASSIGNMENT = {
  sosId: 'RESQ-1023',
  emergencyType: 'Flood',
  location: {
    address: 'Mango, Jamshedpur',
    lat: 22.8296,
    lng: 86.214,
  },
  severity: 'CRITICAL', // CRITICAL | HIGH | MODERATE | LOW
  status: 'EN_ROUTE', // ASSIGNED | ACKNOWLEDGED | EN_ROUTE | ARRIVED | RESCUE_IN_PROGRESS | COMPLETED
  assignedUnit: 'RESQ Unit 07',
  // Original SOS submission details, as filled by the citizen when the SOS was raised.
  description:
    'Flash flooding has surrounded a residential block. Water is rising and has cut off the ground floor; several residents including children and an elderly person are stuck on the upper floor.',
  peopleAffected: 5,
  peopleTrapped: 3,
  peopleInjured: 2,
  headcount: {
    children: 2,
    adults: 2,
    elderly: 1,
  },
  createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(), // 18 min ago
};

// Other rescue personnel/units operating nearby (operational info only).
export const MOCK_NEARBY_UNITS = [
  { id: 'unit-07', name: 'Unit 07', status: 'CURRENT_TEAM', lat: 22.8046, lng: 86.2029 },
  { id: 'unit-12', name: 'Unit 12', status: 'AVAILABLE', lat: 22.8161, lng: 86.1966 },
  { id: 'unit-04', name: 'Unit 04', status: 'ON_OPERATION', lat: 22.795, lng: 86.221 },
  { id: 'unit-09', name: 'Unit 09', status: 'AVAILABLE', lat: 22.834, lng: 86.187 },
];

// Unassigned SOS requests visible to this team (nearby / operationally relevant).
export const MOCK_PENDING_SOS = [
  {
    id: 'RESQ-1031',
    severity: 'HIGH',
    emergencyType: 'Building Collapse',
    location: { address: 'Sakchi, Jamshedpur', lat: 22.8, lng: 86.1997 },
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
  },
  {
    id: 'RESQ-1029',
    severity: 'CRITICAL',
    emergencyType: 'Flood',
    location: { address: 'Kadma, Jamshedpur', lat: 22.7986, lng: 86.2158 },
    createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
  },
  {
    id: 'RESQ-1027',
    severity: 'MODERATE',
    emergencyType: 'Fire',
    location: { address: 'Bistupur, Jamshedpur', lat: 22.7935, lng: 86.1876 },
    createdAt: new Date(Date.now() - 41 * 60 * 1000).toISOString(),
  },
];

export const MOCK_HOSPITALS = [
  { id: 'hosp-1', name: 'Tata Main Hospital', lat: 22.7965, lng: 86.1836 },
  { id: 'hosp-2', name: 'MGM Medical College Hospital', lat: 22.7776, lng: 86.2027 },
];

export const MOCK_SHELTERS = [
  { id: 'shelter-1', name: 'Mango Community Shelter', lat: 22.8355, lng: 86.2183 },
  { id: 'shelter-2', name: 'Sonari Relief Camp', lat: 22.8109, lng: 86.1841 },
];

// Obstacles already on record before this session (submissions add to this list
// at runtime via dataService — this array itself is never mutated).
export const MOCK_OBSTACLES = [
  {
    id: 'obs-1',
    type: 'Flooded Road',
    description: 'Main approach road to Mango submerged, ~1.5ft water.',
    lat: 22.822,
    lng: 86.209,
    address: 'MG Road, near Mango Bridge',
    reportedBy: 'RESQ Unit 12',
    reportedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    status: 'ACTIVE',
  },
];
