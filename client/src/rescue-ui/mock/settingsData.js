/**
 * settingsData — mock data for the Settings page ONLY. Same role as
 * mockData.js plays for the rest of the app: no component reads these
 * exports directly, only services/settingsService.js does.
 *
 * MOCK_PROFILE stands in for real auth/backend profile data (there is no
 * authentication yet — see the task brief). The rescue unit name itself
 * is NOT duplicated here; settingsService reads it from MOCK_TEAM in
 * mockData.js so Settings and the rest of the app never disagree about
 * which unit this is.
 */

export const MOCK_PROFILE = {
  name: 'USER DEMO',
  responderId: 'RESQ-1042',
  role: 'Rescue Responder',
  phone: '+91 98765 43210',
  email: 'responder@example.com',
};

// ON_DUTY | OFF_DUTY | DO_NOT_DISTURB — self-declared by the responder,
// distinct from the operational team-status chips (Available/On
// Operation/etc.) shown elsewhere, which reflect assignment state rather
// than a personal duty toggle.
export const DEFAULT_AVAILABILITY = 'ON_DUTY';

export const DEFAULT_NOTIFICATION_SETTINGS = {
  missionAssignments: true,
  commandCenterMessages: true,
  assistanceResponses: true,
};

export const DEFAULT_EMERGENCY_PREFERENCES = {
  emergencyContact: null, // { name, phone } | null
  preferredCommunication: 'COMMAND_CENTER_CALL', // COMMAND_CENTER_CALL | IN_APP_MESSAGE
  medicalAssistanceRequired: false,
};

export const DEFAULT_INTERFACE_PREFERENCES = {
  compactMapView: false,
  distanceUnit: 'km', // km | mi
  timeFormat24h: true,
};

// Whether this unit's live location is shared with Command Center — a
// stored preference, not a GPS reading itself (see Location & GPS panel,
// which reads real coordinates through locationService, never mock ones).
export const DEFAULT_SHARE_LOCATION = true;
