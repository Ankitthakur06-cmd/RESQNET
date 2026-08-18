/**
 * MOCK / DEMO DATA — Response History page only.
 *
 * Kept separate from the Dashboard's and Command Center's mock files so
 * this page can be built and later swapped for real backend records
 * without touching either. Nothing here is imported by any component
 * directly — everything goes through
 * `src/services/responseHistoryService.js`.
 *
 * Every KPI shown on the page is CALCULATED from these records (see
 * `src/services/missionStatsService.js`) — nothing is a hardcoded number
 * in the UI.
 */

function iso(daysAgo, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const MOCK_MISSION_HISTORY = [
  {
    id: 'RESQ-1023',
    emergencyType: 'Flood',
    severity: 'CRITICAL',
    location: { address: 'Mango, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'SUCCESSFULLY_COMPLETED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02', 'User 03', 'User 04'],
    timestamps: {
      sosCreatedAt: iso(1, 9, 0),
      assignedAt: iso(1, 9, 2),
      acknowledgedAt: iso(1, 9, 8),
      dispatchedAt: iso(1, 9, 9),
      arrivedAt: iso(1, 9, 14),
      completedAt: iso(1, 10, 20),
    },
    peopleAssisted: 5,
    resourcesUsed: ['Boat', 'Medical Kit'],
    obstaclesReported: ['Flooded Road'],
    assistanceRequested: ['Additional Rescue Units'],
  },
  {
    id: 'RESQ-1019',
    emergencyType: 'Medical Emergency',
    severity: 'HIGH',
    location: { address: 'Sakchi, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'SUCCESSFULLY_COMPLETED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02', 'User 03'],
    timestamps: {
      sosCreatedAt: iso(3, 14, 30),
      assignedAt: iso(3, 14, 31),
      acknowledgedAt: iso(3, 14, 36),
      dispatchedAt: iso(3, 14, 37),
      arrivedAt: iso(3, 14, 44),
      completedAt: iso(3, 15, 20),
    },
    peopleAssisted: 1,
    resourcesUsed: ['Medical Kit', 'Transport'],
    obstaclesReported: [],
    assistanceRequested: [],
  },
  {
    id: 'RESQ-1011',
    emergencyType: 'Rescue',
    severity: 'MODERATE',
    location: { address: 'Bistupur, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'SUCCESSFULLY_COMPLETED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02'],
    timestamps: {
      sosCreatedAt: iso(5, 11, 0),
      assignedAt: iso(5, 11, 3),
      acknowledgedAt: iso(5, 11, 11),
      dispatchedAt: iso(5, 11, 12),
      arrivedAt: iso(5, 11, 20),
      completedAt: iso(5, 12, 5),
    },
    peopleAssisted: 2,
    resourcesUsed: ['Rope'],
    obstaclesReported: ['Fallen Tree'],
    assistanceRequested: [],
  },
  {
    id: 'RESQ-1006',
    emergencyType: 'Building Collapse',
    severity: 'CRITICAL',
    location: { address: 'Kadma, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'ESCALATED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02', 'User 03', 'User 04'],
    timestamps: {
      sosCreatedAt: iso(7, 6, 15),
      assignedAt: iso(7, 6, 17),
      acknowledgedAt: iso(7, 6, 28),
      dispatchedAt: iso(7, 6, 29),
      arrivedAt: iso(7, 6, 41),
      completedAt: iso(7, 9, 10),
    },
    peopleAssisted: 8,
    resourcesUsed: ['Rescue Equipment', 'Lighting Equipment'],
    obstaclesReported: ['Building Debris', 'Unsafe Route'],
    assistanceRequested: ['Additional Rescue Units', 'Medical Kit'],
  },
  {
    id: 'RESQ-0998',
    emergencyType: 'Fire',
    severity: 'HIGH',
    location: { address: 'Bistupur, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'ASSISTED_TRANSFERRED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 03'],
    timestamps: {
      sosCreatedAt: iso(9, 20, 5),
      assignedAt: iso(9, 20, 6),
      acknowledgedAt: iso(9, 20, 13),
      dispatchedAt: iso(9, 20, 14),
      arrivedAt: iso(9, 20, 21),
      completedAt: iso(9, 21, 5),
    },
    peopleAssisted: 3,
    resourcesUsed: ['Medical Kit', 'Transport'],
    obstaclesReported: [],
    assistanceRequested: [],
  },
  {
    id: 'RESQ-0991',
    emergencyType: 'Flood',
    severity: 'MODERATE',
    location: { address: 'Sonari, Jamshedpur' },
    status: 'CANCELLED',
    outcome: 'CANCELLED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02'],
    timestamps: {
      sosCreatedAt: iso(11, 16, 0),
      assignedAt: iso(11, 16, 2),
      acknowledgedAt: iso(11, 16, 9),
      dispatchedAt: null,
      arrivedAt: null,
      completedAt: iso(11, 16, 30),
    },
    peopleAssisted: 0,
    resourcesUsed: [],
    obstaclesReported: [],
    assistanceRequested: [],
  },
  {
    id: 'RESQ-0984',
    emergencyType: 'Medical Emergency',
    severity: 'LOW',
    location: { address: 'Mango, Jamshedpur' },
    status: 'COMPLETED',
    outcome: 'SUCCESSFULLY_COMPLETED',
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 04'],
    timestamps: {
      sosCreatedAt: iso(13, 8, 40),
      assignedAt: iso(13, 8, 41),
      acknowledgedAt: iso(13, 8, 45),
      dispatchedAt: iso(13, 8, 46),
      arrivedAt: iso(13, 8, 52),
      completedAt: iso(13, 9, 15),
    },
    peopleAssisted: 1,
    resourcesUsed: ['Medical Kit'],
    obstaclesReported: [],
    assistanceRequested: [],
  },
  {
    id: 'RESQ-1031',
    emergencyType: 'Flood',
    severity: 'CRITICAL',
    location: { address: 'Kadma, Jamshedpur' },
    status: 'IN_PROGRESS',
    outcome: null,
    team: 'RESQ Unit 07',
    teamMembers: ['You', 'User 02', 'User 03'],
    timestamps: {
      sosCreatedAt: iso(0, 7, 30),
      assignedAt: iso(0, 7, 31),
      acknowledgedAt: iso(0, 7, 37),
      dispatchedAt: iso(0, 7, 38),
      arrivedAt: null,
      completedAt: null,
    },
    peopleAssisted: 0,
    resourcesUsed: [],
    obstaclesReported: [],
    assistanceRequested: [],
  },
];
