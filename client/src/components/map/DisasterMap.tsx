import { useEffect } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { RiskLayer } from "./RiskLayer";
import { AffectedAreaLayer } from "./AffectedAreaLayer";
import { ShelterMarker } from "./ShelterMarker";
import { SOSMarkerLayer } from "./SOSMarker";
import { UserLocationMarker } from "./UserLocationMarker";
import { MapLegend } from "./MapLegend";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "../../utils/constants";
import type { AffectedArea, DisasterRisk, Shelter, SOSQueueItem, UserLocation } from "../../types";

/** Recenters the map imperatively when `center`/`zoom` change (e.g. once geolocation resolves). */
function RecenterOnChange({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], zoom);
    // Only re-run when the actual values change, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center.lat, center.lng, zoom]);

  return null;
}

export interface DisasterMapProps {
  riskLayers?: DisasterRisk[];
  affectedAreas?: AffectedArea[];
  shelters?: Shelter[];
  userLocation?: UserLocation | null;
  center?: { lat: number; lng: number };
  zoom?: number;
  selectedShelterId?: string | null;
  onSelectShelter?: (shelterId: string) => void;
  /** Rescue-team only. Omitted (default empty) on the citizen map. */
  sosMarkers?: SOSQueueItem[];
  selectedSOSId?: string | null;
  onSelectSOS?: (id: string) => void;
  className?: string;
}

export function DisasterMap({
  riskLayers = [],
  affectedAreas = [],
  shelters = [],
  userLocation = null,
  center = DEFAULT_MAP_CENTER,
  zoom = DEFAULT_MAP_ZOOM,
  selectedShelterId = null,
  onSelectShelter,
  sosMarkers = [],
  selectedSOSId = null,
  onSelectSOS,
  className = "",
}: DisasterMapProps) {
  return (
    <div className={["relative min-h-[320px] overflow-hidden rounded-lg border border-ink-200", className].join(" ")}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%", minHeight: "320px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterOnChange center={center} zoom={zoom} />

        <RiskLayer risks={riskLayers} />
        <AffectedAreaLayer areas={affectedAreas} />

        {shelters.map((shelter) => (
          <ShelterMarker
            key={shelter.id}
            shelter={shelter}
            isSelected={shelter.id === selectedShelterId}
            onSelect={onSelectShelter}
          />
        ))}

        <SOSMarkerLayer items={sosMarkers} selectedId={selectedSOSId} onSelect={onSelectSOS} />

        <UserLocationMarker location={userLocation} />
      </MapContainer>

      <MapLegend showSOSEntry={sosMarkers.length > 0} />
    </div>
  );
}
