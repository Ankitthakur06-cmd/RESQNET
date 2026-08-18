import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon, MapPin as MapPinPlus } from 'lucide-react';

// --- Custom divIcons built from simple inline SVG glyphs -----------------
// (no emoji / text characters — these render as fixed graphics, not
// selectable text, and stay crisp at any zoom level)
const SVG_GLYPHS = {
  warning:
    '<path d="M12 3.5l9 15.5H3z" fill="none" stroke="white" stroke-width="2" stroke-linejoin="round"/><line x1="12" y1="9.5" x2="12" y2="14" stroke="white" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.7" r="1" fill="white"/>',
  cross:
    '<line x1="12" y1="5" x2="12" y2="19" stroke="white" stroke-width="2.6" stroke-linecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="white" stroke-width="2.6" stroke-linecap="round"/>',
  house:
    '<path d="M4 11l8-7 8 7" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9h12v-9" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};

function svgMarkerIcon(bg, glyphKey, size = 30) {
  const glyph = SVG_GLYPHS[glyphKey];
  return L.divIcon({
    className: '',
    html: `<div style="
        width:${size}px;height:${size}px;border-radius:999px;
        background:${bg};display:flex;align-items:center;justify-content:center;
        box-shadow:0 2px 6px rgba(0,0,0,0.35);border:2px solid #fff;">
        <svg width="${size * 0.55}" height="${size * 0.55}" viewBox="0 0 24 24">${glyph}</svg>
      </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const ICONS = {
  sos: svgMarkerIcon('#dc2626', 'warning', 30),
  team: svgMarkerIcon('#2563eb', 'cross', 32),
  unitAvailable: svgMarkerIcon('#16a34a', 'cross', 26),
  unitOnOp: svgMarkerIcon('#94a3b8', 'cross', 26),
  hospital: svgMarkerIcon('#0ea5e9', 'cross', 26),
  shelter: svgMarkerIcon('#8b5cf6', 'house', 26),
  obstacle: svgMarkerIcon('#d97706', 'warning', 26),
};

function ObstacleLocationPicker({ active, onPick }) {
  useMapEvents({
    click(e) {
      if (active) onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function FitBounds({ points }) {
  const map = useMap();
  React.useEffect(() => {
    if (!points || points.length === 0) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [JSON.stringify(points)]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function LiveResponseMap({
  team,
  assignment,
  nearbyUnits = [],
  hospitals = [],
  shelters = [],
  obstacles = [],
  route,
  loading,
  error,
  pickingLocation = false,
  onPickLocation,
  pickedLocation,
}) {
  const fitPoints = useMemo(() => {
    const pts = [];
    if (team) pts.push([team.lat, team.lng]);
    if (assignment?.location) pts.push([assignment.location.lat, assignment.location.lng]);
    return pts;
  }, [team, assignment]);

  const center = fitPoints[0] || [22.8046, 86.2029];

  if (error) {
    return (
      <div className="card card-pad">
        <div className="card-header">
          <div className="card-title-lg">
            <MapIcon size={16} />
            Live Response Map
          </div>
        </div>
        <div className="empty-state">
          <MapIcon size={26} />
          <span>Unable to load operational map.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title-lg">
          <MapIcon size={16} />
          Live Response Map
        </div>
      </div>

      <div className="map-wrap">
        <div className="map-status-pill">
          {pickingLocation ? (
            <>
              <MapPinPlus size={13} />
              Tap the map to set obstacle location
            </>
          ) : (
            <>
              <span className="dot-live" />
              {loading ? 'Loading map data…' : 'Live Data Active'}
            </>
          )}
        </div>

        <MapContainer center={center} zoom={13} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds points={fitPoints} />
          <ObstacleLocationPicker active={pickingLocation} onPick={onPickLocation} />

          {team && (
            <Marker position={[team.lat, team.lng]} icon={ICONS.team}>
              <Popup>
                <b>{team.unitName}</b>
                <br />
                Your current location
              </Popup>
            </Marker>
          )}

          {assignment?.location && (
            <Marker position={[assignment.location.lat, assignment.location.lng]} icon={ICONS.sos}>
              <Popup>
                <b>{assignment.sosId}</b> — {assignment.emergencyType}
                <br />
                {assignment.location.address}
              </Popup>
            </Marker>
          )}

          {route?.geometry && route.geometry.length > 1 && (
            <Polyline positions={route.geometry} pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.8 }} />
          )}
          {!route?.geometry && team && assignment?.location && (
            <Polyline
              positions={[[team.lat, team.lng], [assignment.location.lat, assignment.location.lng]]}
              pathOptions={{ color: '#2563eb', weight: 3, opacity: 0.5, dashArray: '6 6' }}
            />
          )}

          {nearbyUnits
            .filter((u) => u.status !== 'CURRENT_TEAM')
            .map((u) => (
              <Marker
                key={u.id}
                position={[u.lat, u.lng]}
                icon={u.status === 'AVAILABLE' ? ICONS.unitAvailable : ICONS.unitOnOp}
              >
                <Popup>
                  <b>{u.name}</b>
                  <br />
                  {u.status === 'AVAILABLE' ? 'Available' : 'On another operation'}
                </Popup>
              </Marker>
            ))}

          {hospitals.map((h) => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={ICONS.hospital}>
              <Popup>
                <b>{h.name}</b>
                <br />
                Hospital
              </Popup>
            </Marker>
          ))}

          {shelters.map((s) => (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={ICONS.shelter}>
              <Popup>
                <b>{s.name}</b>
                <br />
                Shelter
              </Popup>
            </Marker>
          ))}

          {pickedLocation && (
            <Marker position={[pickedLocation.lat, pickedLocation.lng]} icon={ICONS.obstacle}>
              <Popup>Selected obstacle location</Popup>
            </Marker>
          )}

          {obstacles.map((o) => (
            <Marker key={o.id} position={[o.lat, o.lng]} icon={ICONS.obstacle}>
              <Popup>
                <b>{o.type}</b>
                <br />
                {o.description}
                <br />
                <small>Reported by {o.reportedBy}</small>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="map-legend">
          <span><i className="legend-dot" style={{ background: '#dc2626' }} />SOS</span>
          <span><i className="legend-dot" style={{ background: '#2563eb' }} />Team</span>
          <span><i className="legend-dot" style={{ background: '#16a34a' }} />Units</span>
          <span><i className="legend-dot" style={{ background: '#0ea5e9' }} />Hospitals</span>
          <span><i className="legend-dot" style={{ background: '#8b5cf6' }} />Shelters</span>
          <span><i className="legend-dot" style={{ background: '#d97706' }} />Obstacles</span>
        </div>
      </div>
    </div>
  );
}
