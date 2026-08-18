import { apiClient, toApiError } from "./apiClient";
import type { ApiResponse, MedicalInfoCategory, MedicalInformation } from "../types";

/**
 * This layer only ever fetches verified-source content from the
 * backend — it must never construct or fabricate medical content
 * client-side. See types/medical.types.ts for the provenance fields
 * every record is required to carry.
 */
export const medicalApi = {
  async getMedicalInformation(category?: MedicalInfoCategory): Promise<ApiResponse<MedicalInformation[]>> {
    try {
      const { data } = await apiClient.get<MedicalInformation[]>("/medical", {
        params: category ? { category } : undefined,
      });
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },
};
