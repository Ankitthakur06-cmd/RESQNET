import type { ComponentType } from "react";
import MapDashboard from "./TeammateMapImpl";

export interface TeammateMapRouteUpdate {
  shelter: {
    id: number;
    name: string;
    pos: [number, number];
    slots: number;
    capacity: string;
  } | null;
  distance: string | null;
  duration: number | null;
  loading: boolean;
  isCompromised: boolean;
  coords?: [number, number][];
}

export interface TeammateMapProps {
  onRouteUpdate?: (route: TeammateMapRouteUpdate) => void;
  onShelterChange?: (shelter: TeammateMapRouteUpdate["shelter"]) => void;
}

const TeammateMap = MapDashboard as unknown as ComponentType<TeammateMapProps>;

export default TeammateMap;
export { TeammateMap };
