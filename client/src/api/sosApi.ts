import { apiClient, apiRequest } from "./apiClient";
import type {
  ApiResponse,
  BackendEnvelope,
  SOSDetailRecord,
  SOSQueueItem,
  SOSRequest,
  SOSUpdatableStatus,
} from "../types";

export type CreateSOSPayload = Omit<
  SOSRequest,
  "id" | "userId" | "status" | "createdAt" | "updatedAt"
>;

/**
 * All calls go through apiClient + apiRequest, which unwraps the
 * backend's `{ success, data, requestId, timestamp }` envelope and
 * normalizes errors — matching authApi.ts. Previously this file
 * manually unwrapped Axios responses itself, which double-wrapped
 * the payload against the real backend; fixed here rather than
 * introducing a second response format.
 */
export const sosApi = {
  /** POST /sos — authenticated citizen only. */
  async createSOS(payload: CreateSOSPayload): Promise<ApiResponse<SOSRequest>> {
    return apiRequest<SOSRequest>(
      apiClient.post<BackendEnvelope<SOSRequest>>("/sos", payload),
    );
  },

  /**
   * GET /sos/mine — a citizen's own requests and responder status.
   */
  async getMySOSRequests(): Promise<ApiResponse<SOSRequest[]>> {
    return apiRequest<SOSRequest[]>(
      apiClient.get<BackendEnvelope<SOSRequest[]>>("/sos/mine"),
    );
  },

  /** GET /sos/active — rescue-team only, priority-ordered active queue. */
  async getActiveSOSRequests(): Promise<ApiResponse<SOSQueueItem[]>> {
    return apiRequest<SOSQueueItem[]>(
      apiClient.get<BackendEnvelope<SOSQueueItem[]>>("/sos/active"),
    );
  },

  /** GET /sos/:id — rescue-team only, full incident detail. */
  async getSOSById(id: string): Promise<ApiResponse<SOSDetailRecord>> {
    return apiRequest<SOSDetailRecord>(
      apiClient.get<BackendEnvelope<SOSDetailRecord>>(`/sos/${id}`),
    );
  },

  /** POST /sos/:id/assign — rescue-team only; assigns to the calling user. */
  async assignSOS(id: string): Promise<ApiResponse<SOSDetailRecord>> {
    return apiRequest<SOSDetailRecord>(
      apiClient.post<BackendEnvelope<SOSDetailRecord>>(`/sos/${id}/assign`),
    );
  },

  /** PATCH /sos/:id/status — rescue-team only; must be the assigned team member. */
  async updateSOSStatus(
    id: string,
    status: SOSUpdatableStatus,
  ): Promise<ApiResponse<SOSDetailRecord>> {
    return apiRequest<SOSDetailRecord>(
      apiClient.patch<BackendEnvelope<SOSDetailRecord>>(`/sos/${id}/status`, { status }),
    );
  },
};
