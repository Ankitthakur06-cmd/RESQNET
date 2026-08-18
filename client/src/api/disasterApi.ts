import { apiClient, toApiError } from "./apiClient";
import type { AffectedArea, ApiResponse, DisasterRisk } from "../types";

export const disasterApi = {
  async getRiskLayers(): Promise<ApiResponse<DisasterRisk[]>> {
    try {
      const { data } = await apiClient.get<DisasterRisk[]>("/disaster/risk-layers");
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },

  async getAffectedAreas(): Promise<ApiResponse<AffectedArea[]>> {
    try {
      const { data } = await apiClient.get<AffectedArea[]>("/disaster/affected-areas");
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },
};
