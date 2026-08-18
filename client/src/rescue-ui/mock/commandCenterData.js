/**
 * MOCK / DEMO DATA — Command Center Update page only.
 *
 * Kept separate from `src/mock/mockData.js` (which backs the Dashboard) so
 * this page can be built and swapped for a real backend without touching
 * anything the Dashboard depends on. Nothing here is imported by any
 * component directly — everything goes through
 * `src/services/commandCenterService.js`.
 */

export const MOCK_ASSIGNED_TEAM = {
  id: 'team-resq-07',
  unitName: 'RESQ Unit 07',
  emergency: 'Flood Rescue',
  members: [
    { name: 'You', role: 'Responder' },
    { name: 'User 02', role: 'Responder' },
    { name: 'User 03', role: 'Responder' },
    { name: 'User 04', role: 'Responder' },
  ],
  teamLeader: 'Rahul Kumar',
  status: 'ON_OPERATION', // AVAILABLE | ON_OPERATION | CRITICAL | OFFLINE
};

export const MOCK_COMMAND_CENTER = {
  connected: true,
  controlOfficer: 'Operations Desk 02',
};

// Chronological (oldest first) — rendered as a log with newest at the bottom.
export const MOCK_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'Command Center',
    senderType: 'COMMAND_CENTER',
    message: 'Proceed to Sector B.',
    timestamp: todayAt(9, 2),
  },
  {
    id: 'msg-2',
    sender: 'You',
    senderType: 'USER',
    message: 'Situation stable. Proceeding with rescue.',
    timestamp: todayAt(9, 8),
  },
  {
    id: 'msg-3',
    sender: 'Command Center',
    senderType: 'COMMAND_CENTER',
    message: 'Unit 07, additional team dispatched. ETA 8 minutes.',
    timestamp: todayAt(9, 12),
  },
];

export const MOCK_ACTIVE_REQUESTS = [
  {
    id: 'req-1',
    type: 'UNITS',
    label: 'Additional Rescue Units',
    quantity: 2,
    status: 'REQUESTED',
    createdAt: todayAt(10, 5),
  },
  {
    id: 'req-2',
    type: 'RESOURCES',
    label: 'Medical Supplies',
    status: 'APPROVED',
    etaMinutes: 8,
    createdAt: todayAt(9, 40),
  },
];

// Helper: build a Date for "today" at a fixed hour/minute, so demo
// timestamps stay readable regardless of when the app is run.
function todayAt(hour, minute) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
