import { create } from "zustand";
import { disasterApi } from "../api/disasterApi";
import { USE_MOCK_DATA, mockDisasterRisks, mockAffectedAreas } from "../data/mock";
import type { AffectedArea, DisasterRisk } from "../types";

interface DisasterStore {
  riskLayers: DisasterRisk[];
  affectedAreas: AffectedArea[];
  isLoading: boolean;
  error: string | null;

  fetchRiskLayers: () => Promise<void>;
  fetchAffectedAreas: () => Promise<void>;
}

export const useDisasterStore = create<DisasterStore>((set) => ({
  riskLayers: [],
  affectedAreas: [],
  isLoading: false,
  error: null,

  async fetchRiskLayers() {
    set({ isLoading: true, error: null });

    if (USE_MOCK_DATA) {
      set({ riskLayers: mockDisasterRisks, isLoading: false });
      return;
    }

    const response = await disasterApi.getRiskLayers();
    if (response.success && response.data) {
      set({ riskLayers: response.data, isLoading: false });
    } else {
      set({ isLoading: false, error: response.error?.message ?? "Failed to load risk layers." });
    }
  },

  async fetchAffectedAreas() {
    set({ isLoading: true, error: null });

    if (USE_MOCK_DATA) {
      set({ affectedAreas: mockAffectedAreas, isLoading: false });
      return;
    }

    const response = await disasterApi.getAffectedAreas();
    if (response.success && response.data) {
      set({ affectedAreas: response.data, isLoading: false });
    } else {
      set({ isLoading: false, error: response.error?.message ?? "Failed to load affected areas." });
    }
  },
}));
