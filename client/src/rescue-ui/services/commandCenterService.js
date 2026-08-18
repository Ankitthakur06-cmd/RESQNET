/**
 * commandCenterService — THE SINGLE SEAM between the Command Center Update
 * page and real data. Same pattern as `src/services/dataService.js`: every
 * component calls a function here, every function currently reads/writes
 * `src/mock/commandCenterData.js` because no live backend was available.
 *
 * TO CONNECT A REAL BACKEND (including real-time chat/connection state):
 * - fetchAssignedTeam / fetchCommandCenterStatus / fetchMessages /
 *   fetchActiveRequests -> replace with real GET calls.
 * - sendMessage / submitAssistanceRequest -> replace with real POST calls.
 * - fetchCommandCenterStatus's `connected` flag is the one place a
 *   WebSocket/live connection state should plug in later — nothing else
 *   needs to change.
 *
 * No fabricated responses: sendMessage only ever adds the user's own
 * message, submitAssistanceRequest only ever creates a REQUESTED-status
 * entry. Nothing here invents a Command Center reply or silently changes a
 * status — that only happens if a real backend/service does it.
 */
import {
  MOCK_ASSIGNED_TEAM,
  MOCK_COMMAND_CENTER,
  MOCK_MESSAGES,
  MOCK_ACTIVE_REQUESTS,
} from '../mock/commandCenterData';

// In-memory stores standing in for backend tables, so messages/requests
// persist for the session. Replace with real POST + refetch once a backend
// exists.
let messagesStore = [...MOCK_MESSAGES];
let requestsStore = [...MOCK_ACTIVE_REQUESTS];
let messageIdCounter = messagesStore.length + 1;
let requestIdCounter = requestsStore.length + 1;

const SIMULATED_LATENCY_MS = 250;
const delay = (ms = SIMULATED_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

export async function fetchAssignedTeam() {
  await delay();
  return { ...MOCK_ASSIGNED_TEAM };
}

/** Connection + control-officer info. `connected` is the seam for real-time state later. */
export async function fetchCommandCenterStatus() {
  await delay();
  return { ...MOCK_COMMAND_CENTER };
}

export async function fetchMessages() {
  await delay(150);
  return messagesStore.map((m) => ({ ...m }));
}

/**
 * Adds the user's own message only. Never fabricates a Command Center
 * reply — replace with a real POST /api/messages once a backend exists.
 */
export async function sendMessage(text) {
  await delay(400);
  const trimmed = (text || '').trim();
  if (!trimmed) throw new Error('EMPTY_MESSAGE');

  const record = {
    id: `msg-${messageIdCounter++}`,
    sender: 'You',
    senderType: 'USER',
    message: trimmed,
    timestamp: new Date().toISOString(),
  };
  messagesStore = [...messagesStore, record];
  return { ...record };
}

export async function fetchActiveRequests() {
  await delay(150);
  return requestsStore.map((r) => ({ ...r }));
}

/**
 * Submits an assistance request (rescue units / resources / other).
 * Always created with status REQUESTED — no status is ever advanced or
 * randomized here; that only happens when a real Command Center backend
 * acts on it.
 */
export async function submitAssistanceRequest(request) {
  await delay(500);

  if (!request.type || !request.priority) {
    throw new Error('MISSING_REQUIRED_FIELDS');
  }

  const label =
    request.type === 'UNITS'
      ? 'Additional Rescue Units'
      : request.type === 'RESOURCES'
      ? request.resourceType || 'Resources'
      : request.assistanceType || 'Other Assistance';

  const record = {
    id: `req-${requestIdCounter++}`,
    type: request.type,
    label,
    reason: request.reason || null,
    description: request.description || null,
    quantity: request.quantity || null,
    priority: request.priority,
    status: 'REQUESTED',
    createdAt: new Date().toISOString(),
  };

  requestsStore = [record, ...requestsStore];
  return { ...record };
}
