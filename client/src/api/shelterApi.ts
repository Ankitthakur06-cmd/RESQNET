import { apiClient, toApiError } from "./apiClient";
import type { ApiResponse, RouteInfo, Shelter } from "../types";

export const shelterApi = {
  async getShelters(): Promise<ApiResponse<Shelter[]>> {
    try {
      const { data } = await apiClient.get<Shelter[]>("/shelters");
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },

  async getNearestShelter(lat: number, lng: number): Promise<ApiResponse<Shelter>> {
    try {
      const { data } = await apiClient.get<Shelter>("/shelters/nearest", { params: { lat, lng } });
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },

  async getSafeRoute(lat: number, lng: number, shelterId: string): Promise<ApiResponse<RouteInfo>> {
    try {
      const { data } = await apiClient.get<RouteInfo>(`/shelters/${shelterId}/route`, {
        params: { lat, lng },
      });
      return { success: true, data };
    } catch (error) {
      return { success: false, data: null, error: toApiError(error) };
    }
  },
};
