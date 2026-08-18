import { create } from "zustand";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "../utils/constants";
import { shelterApi } from "../api/shelterApi";
import { USE_MOCK_DATA, mockShelters } from "../data/mock";
import type { Shelter, UserLocation } from "../types";

interface MapStore {
  center: { lat: number; lng: number };
  zoom: number;
  userLocation: UserLocation | null;
  shelters: Shelter[];
  selectedShelterId: string | null;
  isLoadingShelters: boolean;
  sheltersError: string | null;

  setCenter: (center: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  setUserLocation: (location: UserLocation | null) => void;
  setShelters: (shelters: Shelter[]) => void;
  selectShelter: (shelterId: string | null) => void;
  fetchShelters: () => Promise<void>;
}

export const useMapStore = create<MapStore>((set) => ({
  center: DEFAULT_MAP_CENTER,
  zoom: DEFAULT_MAP_ZOOM,
  userLocation: null,
  shelters: [],
  selectedShelterId: null,
  isLoadingShelters: false,
  sheltersError: null,

  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setUserLocation: (userLocation) => set({ userLocation }),
  setShelters: (shelters) => set({ shelters }),
  selectShelter: (selectedShelterId) => set({ selectedShelterId }),

  async fetchShelters() {
    set({ isLoadingShelters: true, sheltersError: null });

    if (USE_MOCK_DATA) {
      set({ shelters: mockShelters, isLoadingShelters: false });
      return;
    }

    const response = await shelterApi.getShelters();
    if (response.success && response.data) {
      set({ shelters: response.data, isLoadingShelters: false });
    } else {
      set({
        isLoadingShelters: false,
        sheltersError: response.error?.message ?? "Failed to load shelters.",
      });
    }
  },
}));
