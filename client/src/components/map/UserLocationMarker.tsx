import { CircleMarker, Popup } from "react-leaflet";
import type { UserLocation } from "../../types";

/** Renders the citizen's current position on the map, if known. */
export interface UserLocationMarkerProps {
  location: UserLocation | null;
}

export function UserLocationMarker({ location }: UserLocationMarkerProps) {
  if (!location) {
    return null;
  }

  return (
    <CircleMarker
      center={[location.lat, location.lng]}
      radius={8}
      pathOptions={{
        color: "white",
        weight: 2,
        fillColor: "var(--color-ops-600)",
        fillOpacity: 1,
      }}
    >
      <Popup>Your current location</Popup>
    </CircleMarker>
  );
}
