import { create } from "zustand";
import { sosApi } from "../api/sosApi";
import type {
  SOSDeliveryStatus,
  SOSDetailRecord,
  SOSLevel,
  SOSQueueItem,
  SOSRequest,
  SOSUpdatableStatus,
} from "../types";

type SubmitPayload = Omit<SOSRequest, "id" | "userId" | "status" | "createdAt" | "updatedAt" | "level">;

interface SOSStore {
  // ---- Citizen submission flow (unchanged from Phase B1 scaffolding) ----
  myRequests: SOSRequest[];

  /** The user's own assessment of their situation — never derived
   *  from area/disaster severity. Reset whenever a new level is picked. */
  selectedLevel: SOSLevel | null;
  deliveryStatus: SOSDeliveryStatus;
  deliveryError: string | null;
  /** Only ever populated by an actual backend response — never set optimistically. */
  acknowledgedRequest: SOSRequest | null;

  selectLevel: (level: SOSLevel) => void;
  /** Opens the confirmation step. No-op if no level is selected yet. */
  beginConfirm: () => void;
  cancelConfirm: () => void;
  /** Authenticated citizen submission path — hits the real SOS API
   *  through the shared apiClient/sosApi. Never short-circuited into
   *  a fake SENT/ACKNOWLEDGED state on failure. */
  submitSOS: (payload: SubmitPayload) => Promise<void>;
  resetDelivery: () => void;

  fetchMyRequests: () => Promise<void>;

  // ---- Rescue-team operations (Phase B2) ----
  activeQueue: SOSQueueItem[];
  loadingQueue: boolean;
  queueError: string | null;

  selectedSOS: SOSDetailRecord | null;
  loadingDetail: boolean;
  detailError: string | null;

  assigning: boolean;
  assignError: string | null;

  updatingStatus: boolean;
  statusUpdateError: string | null;

  fetchActiveQueue: () => Promise<void>;
  fetchSOSDetail: (id: string) => Promise<void>;
  clearSelectedSOS: () => void;
  assignSelectedToSelf: () => Promise<boolean>;
  updateSelectedStatus: (status: SOSUpdatableStatus) => Promise<boolean>;
}

/** Replaces a queue item in place after an assign/status-update response, without a full refetch. */
function replaceInQueue(queue: SOSQueueItem[], updated: SOSDetailRecord): SOSQueueItem[] {
  return queue.map((item) => (item.id === updated.id ? updated : item));
}

export const useSOSStore = create<SOSStore>((set, get) => ({
  myRequests: [],

  selectedLevel: null,
  deliveryStatus: "IDLE",
  deliveryError: null,
  acknowledgedRequest: null,

  selectLevel(level) {
    set({ selectedLevel: level, deliveryStatus: "IDLE", deliveryError: null, acknowledgedRequest: null });
  },

  beginConfirm() {
    if (!get().selectedLevel) {
      return;
    }
    set({ deliveryStatus: "CONFIRMING" });
  },

  cancelConfirm() {
    set({ deliveryStatus: "IDLE" });
  },

  resetDelivery() {
    set({ deliveryStatus: "IDLE", deliveryError: null, acknowledgedRequest: null });
  },

  async submitSOS(payload) {
    const level = get().selectedLevel;
    if (!level) {
      set({ deliveryStatus: "FAILED", deliveryError: "Select a severity level first." });
      return;
    }

    set({ deliveryStatus: "SENDING", deliveryError: null });

    const response = await sosApi.createSOS({ ...payload, level });

    if (response.success && response.data) {
      // A positive state is only ever reached here, driven entirely
      // by what the backend actually returned. The backend's status
      // model starts every new SOS at PENDING (no ACKNOWLEDGED
      // concept at creation time), so a successful create always
      // maps to SENT — never fabricated further.
      set({
        deliveryStatus: "SENT",
        acknowledgedRequest: response.data,
        deliveryError: null,
      });
      return;
    }

    set({
      deliveryStatus: "FAILED",
      deliveryError:
        response.error?.code === "NETWORK_ERROR"
          ? "SOS delivery isn't connected to a backend yet. This request was not sent."
          : (response.error?.message ?? "Failed to send SOS."),
      acknowledgedRequest: null,
    });
  },

  async fetchMyRequests() {
    const response = await sosApi.getMySOSRequests();
    if (response.success && response.data) {
      set({ myRequests: response.data });
    }
  },

  // ---- Rescue-team operations ----
  activeQueue: [],
  loadingQueue: false,
  queueError: null,

  selectedSOS: null,
  loadingDetail: false,
  detailError: null,

  assigning: false,
  assignError: null,

  updatingStatus: false,
  statusUpdateError: null,

  async fetchActiveQueue() {
    set({ loadingQueue: true, queueError: null });
    const response = await sosApi.getActiveSOSRequests();
    if (response.success && response.data) {
      set({ activeQueue: response.data, loadingQueue: false });
    } else {
      set({ loadingQueue: false, queueError: response.error?.message ?? "Failed to load active SOS queue." });
    }
  },

  async fetchSOSDetail(id) {
    set({ loadingDetail: true, detailError: null, selectedSOS: null });
    const response = await sosApi.getSOSById(id);
    if (response.success && response.data) {
      set({ selectedSOS: response.data, loadingDetail: false });
    } else {
      set({ loadingDetail: false, detailError: response.error?.message ?? "Failed to load SOS details." });
    }
  },

  clearSelectedSOS() {
    set({ selectedSOS: null, detailError: null, assignError: null, statusUpdateError: null });
  },

  async assignSelectedToSelf() {
    const current = get().selectedSOS;
    if (!current) {
      return false;
    }
    set({ assigning: true, assignError: null });
    const response = await sosApi.assignSOS(current.id);
    if (response.success && response.data) {
      set((state) => ({
        assigning: false,
        selectedSOS: response.data,
        activeQueue: replaceInQueue(state.activeQueue, response.data as SOSDetailRecord),
      }));
      return true;
    }
    set({ assigning: false, assignError: response.error?.message ?? "Failed to assign SOS." });
    return false;
  },

  async updateSelectedStatus(status) {
    const current = get().selectedSOS;
    if (!current) {
      return false;
    }
    set({ updatingStatus: true, statusUpdateError: null });
    const response = await sosApi.updateSOSStatus(current.id, status);
    if (response.success && response.data) {
      set((state) => ({
        updatingStatus: false,
        selectedSOS: response.data,
        activeQueue:
          status === "RESOLVED"
            ? state.activeQueue.filter((item) => item.id !== current.id)
            : replaceInQueue(state.activeQueue, response.data as SOSDetailRecord),
      }));
      return true;
    }
    set({
      updatingStatus: false,
      statusUpdateError: response.error?.message ?? "Failed to update SOS status.",
    });
    return false;
  },
}));
