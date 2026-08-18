import { Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";
import type { SOSQueueItem } from "../../types";
import { SOS_LEVEL_COLOR, SOS_LEVEL_LABELS, SOS_STATUS_LABELS } from "../../utils/constants";

/**
 * Square marker (vs. ShelterMarker's circle) so SOS incidents stay
 * visually distinct from shelters/hospitals at a glance, even though
 * both use the same divIcon technique to avoid Leaflet's default
 * marker asset issue under Vite (see ShelterMarker.tsx).
 */
function buildSOSIcon(item: SOSQueueItem, isSelected: boolean) {
  const color = SOS_LEVEL_COLOR[item.level];
  const size = isSelected ? 20 : 16;

  return divIcon({
    className: "",
    html: `<span style="
      display:block;
      width:${size}px;
      height:${size}px;
      border-radius:4px;
      background:${color};
      border:2px solid white;
      box-shadow:0 1px 3px rgba(0,0,0,0.5);
      transform:rotate(45deg);
    "></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/** Renders a single SOS incident pin on the rescue-team map. */
export interface SOSMarkerProps {
  item: SOSQueueItem;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

export function SOSMarker({ item, isSelected = false, onSelect }: SOSMarkerProps) {
  if (item.lat === undefined || item.lng === undefined) {
    // Location is optional at creation time (a citizen must not be
    // blocked from sending an SOS without geolocation) — an incident
    // with no coordinates simply has no map pin. It's still visible
    // in the queue list.
    return null;
  }

  return (
    <Marker
      position={[item.lat, item.lng]}
      icon={buildSOSIcon(item, isSelected)}
      eventHandlers={{ click: () => onSelect?.(item.id) }}
    >
      <Popup>
        <p className="font-semibold">{SOS_LEVEL_LABELS[item.level]}</p>
        <p>{SOS_STATUS_LABELS[item.status]}</p>
        <p>{item.citizen.name}</p>
      </Popup>
    </Marker>
  );
}

/** Renders active SOS incidents as pins; incidents without coordinates are skipped. */
export interface SOSMarkerLayerProps {
  items: SOSQueueItem[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export function SOSMarkerLayer({ items, selectedId = null, onSelect }: SOSMarkerLayerProps) {
  return (
    <>
      {items.map((item) => (
        <SOSMarker key={item.id} item={item} isSelected={item.id === selectedId} onSelect={onSelect} />
      ))}
    </>
  );
}
