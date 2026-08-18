import { Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";
import type { Shelter } from "../../types";

/**
 * Uses a CSS-based divIcon rather than Leaflet's default marker
 * image, since the default icon asset path breaks under bundlers
 * (a well-known Leaflet/Vite issue) without extra asset-copy config.
 */
function buildShelterIcon(shelter: Shelter, isSelected: boolean) {
  const color = !shelter.isOperational
    ? "var(--color-ink-400)"
    : shelter.type === "HOSPITAL"
      ? "var(--color-critical-600)"
      : "var(--color-safe-600)";

  const size = isSelected ? 18 : 14;

  return divIcon({
    className: "",
    html: `<span style="
      display:block;
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:2px solid white;
      box-shadow:0 1px 3px rgba(0,0,0,0.4);
    "></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/** Renders a single shelter/hospital pin on the map. */
export interface ShelterMarkerProps {
  shelter: Shelter;
  isSelected?: boolean;
  onSelect?: (shelterId: string) => void;
}

export function ShelterMarker({ shelter, isSelected = false, onSelect }: ShelterMarkerProps) {
  return (
    <Marker
      position={[shelter.lat, shelter.lng]}
      icon={buildShelterIcon(shelter, isSelected)}
      eventHandlers={{ click: () => onSelect?.(shelter.id) }}
    >
      <Popup>
        <p className="font-semibold">{shelter.name}</p>
        <p>{shelter.type === "HOSPITAL" ? "Hospital" : "Shelter"}</p>
        <p>{shelter.isOperational ? "Operational" : "Not currently operational"}</p>
        {shelter.address && <p>{shelter.address}</p>}
        {typeof shelter.capacity === "number" && (
          <p>
            Capacity: {shelter.currentOccupancy ?? "?"} / {shelter.capacity}
          </p>
        )}
        {shelter.contactPhone && <p>Contact: {shelter.contactPhone}</p>}
      </Popup>
    </Marker>
  );
}
