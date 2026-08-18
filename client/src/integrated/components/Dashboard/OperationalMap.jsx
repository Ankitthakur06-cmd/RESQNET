import React from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { C } from "../../theme/colors";

// -----------------------------------------------------------------------
// OperationalMap — shared Leaflet/OpenStreetMap component for BhairavX's
// operational (officer-facing) views. Used by LiveSituationalMap on the
// Dashboard; written generically enough to reuse on a future dedicated
// Live Map page without changes.
//
// This is a clean situational map only — operational statistics (units
// deployed, distance, ETA) live in the Live Response Data strip above it,
// never as overlays here. This component draws geography only: SOS
// markers, rescue units, facilities, disaster zones, and blocked routes.
//
// Uses OpenStreetMap tiles (free, no API key) and plain L.divIcon markers
// (emoji + color) instead of the Leaflet default marker images, which
// avoids the well-known broken-icon-path issue under Vite bundling.
// -----------------------------------------------------------------------

const CATEGORY_STYLE = {
  sos: { emoji: "🔴", color: C.critical, label: "SOS Incident" },
  team: { emoji: "🚑", color: C.brand, label: "Rescue Unit" },
  hospital: { emoji: "🏥", color: C.success, label: "Hospital" },
  shelter: { emoji: "🏠", color: C.warning, label: "Shelter" },
  relief: { emoji: "📦", color: C.purple, label: "Relief Center" },
};

const ZONE_SEVERITY_COLOR = {
  CRITICAL: C.critical,
  HIGH: C.warning,
  MEDIUM: C.brand,
};

function makeIcon(category) {
  const style = CATEGORY_STYLE[category] || CATEGORY_STYLE.sos;
  return L.divIcon({
    html: `<div style="
      width: 30px; height: 30px; border-radius: 50%;
      background: ${style.color}; border: 2px solid #fff;
      box-shadow: 0 1px 4px rgba(0,0,0,0.35);
      display: flex; align-items: center; justify-content: center;
      font-size: 14px;
    ">${style.emoji}</div>`,
    className: "", // suppress default leaflet-div-icon styling
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function OperationalMap({
  center,
  zoom = 13,
  sosMarkers = [],
  teamMarkers = [],
  facilities = [],
  zones = [],
  blockedRoutes = [],
  routeCoords,
  height = 280,
}) {
  return (
    <div className="relative rounded-xl overflow-hidden" style={{ height, border: `1px solid ${C.border}` }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Disaster-affected zones, behind everything else */}
        {zones.map((z) => (
          <Circle
            key={z.id}
            center={[z.center.lat, z.center.lng]}
            radius={z.radiusM}
            pathOptions={{
              color: ZONE_SEVERITY_COLOR[z.severity] || C.brand,
              fillColor: ZONE_SEVERITY_COLOR[z.severity] || C.brand,
              fillOpacity: 0.12,
              weight: 1.5,
            }}
          >
            <Popup>
              <strong>{z.name}</strong>
              <br />
              Severity: {z.severity}
            </Popup>
          </Circle>
        ))}

        {/* Blocked / impassable routes */}
        {blockedRoutes.map((r) => (
          <Polyline
            key={r.id}
            positions={r.coords}
            pathOptions={{ color: C.critical, weight: 3, opacity: 0.85, dashArray: "6 6" }}
          >
            <Popup>{r.label}</Popup>
          </Polyline>
        ))}

        {/* Active rescue route, if any */}
        {routeCoords && routeCoords.length > 1 && (
          <Polyline positions={routeCoords} pathOptions={{ color: C.brand, weight: 4, opacity: 0.85 }} />
        )}

        {sosMarkers.map((m) => (
          <Marker key={m.id} position={[m.latitude, m.longitude]} icon={makeIcon("sos")}>
            <Popup>
              <strong>{m.id}</strong>
              <br />
              {m.label}
            </Popup>
          </Marker>
        ))}

        {teamMarkers.map((t) => (
          <Marker key={t.name} position={[t.latitude, t.longitude]} icon={makeIcon("team")}>
            <Popup>
              <strong>{t.name}</strong>
              <br />
              Status: {t.status}
            </Popup>
          </Marker>
        ))}

        {facilities.map((f) => (
          <Marker key={f.id} position={[f.latitude, f.longitude]} icon={makeIcon(f.type)}>
            <Popup>
              <strong>{f.name}</strong>
              <br />
              {CATEGORY_STYLE[f.type]?.label}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div
        className="absolute bottom-2 left-2 z-[1000] flex flex-wrap gap-x-3 gap-y-1 px-2.5 py-2 rounded-lg text-[10.5px] font-medium"
        style={{ background: "rgba(255,255,255,0.95)", border: `1px solid ${C.border}`, color: C.textMuted, maxWidth: "calc(100% - 16px)" }}
      >
        {Object.entries(CATEGORY_STYLE).map(([key, s]) => (
          <span key={key} className="flex items-center gap-1">
            <span>{s.emoji}</span> {s.label}
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span style={{ display: "inline-block", width: 10, height: 2, background: C.critical, opacity: 0.85 }} />
          Blocked Route
        </span>
      </div>
    </div>
  );
}
