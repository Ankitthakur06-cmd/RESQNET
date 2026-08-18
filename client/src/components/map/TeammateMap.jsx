import { useEffect, useState, useCallback } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Polygon, 
  Marker, 
  Popup, 
  Polyline, 
  useMap, 
  useMapEvents 
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// --- MARKERS ---
const createDivIcon = (bgColor, iconSvg, badgeText = "") => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${bgColor};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        transform: translate(-50%, -50%);
        position: relative;
      ">
        ${iconSvg}
        ${badgeText ? `
          <span style="
            position: absolute;
            top: -8px;
            right: -8px;
            background: #0f172a;
            color: #38bdf8;
            font-size: 9px;
            font-weight: 800;
            padding: 1px 5px;
            border-radius: 4px;
            border: 1px solid #334155;
          ">${badgeText}</span>
        ` : ''}
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });
};

const shelterIcon = createDivIcon(
  '#059669', 
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
  'BASE'
);

const userIcon = L.divIcon({
  className: 'custom-leaflet-user',
  html: `
    <div style="position: relative; width: 26px; height: 26px; transform: translate(-50%, -50%);">
      <div style="position: absolute; width: 26px; height: 26px; background: #2563eb; border-radius: 50%; border: 3.5px solid white; box-shadow: 0 0 16px #2563eb;"></div>
      <div style="position: absolute; width: 50px; height: 50px; top: -12px; left: -12px; background: rgba(37,99,235,0.35); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -16],
});

const hazardIcon = createDivIcon(
  '#dc2626', 
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
);
function FitRouteBounds({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords && coords.length > 1) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, {
        paddingTopLeft: [70, 70],
        paddingBottomRight: [70, 70],
        maxZoom: 13,
        animate: true,
        duration: 1.0,
      });
    }
  }, [coords, map]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

// --- DATA ---
const REGIONS = {
  JHARKHAND_WB: { name: "Jharkhand / WB (Subarnarekha)", center: [22.8046, 86.2029], defaultUser: [22.7850, 86.1750] },
  ALL_INDIA: { name: "🇮🇳 Whole India (Overview)", center: [22.9734, 78.6569], defaultUser: [22.8046, 86.2029] },
  ASSAM: { name: "Assam (Brahmaputra Basin)", center: [26.2006, 92.9376], defaultUser: [26.1500, 91.7000] },
  BIHAR: { name: "Bihar (Kosi & Ganga Belt)", center: [25.6500, 85.8000], defaultUser: [25.5800, 85.1000] },
  MAHARASHTRA: { name: "Maharashtra (Mumbai Coastal)", center: [19.0760, 72.8777], defaultUser: [19.0200, 72.8500] },
  TAMIL_NADU: { name: "Tamil Nadu (Chennai)", center: [13.0827, 80.2707], defaultUser: [13.0200, 80.2200] },
  KERALA: { name: "Kerala (Periyar Basin)", center: [9.9312, 76.2673], defaultUser: [9.9500, 76.3200] },
  DELHI: { name: "Delhi NCR (Yamuna)", center: [28.6139, 77.2090], defaultUser: [28.6300, 77.2500] }
};

const ALL_SHELTERS = [
  { id: 101, region: 'JHARKHAND_WB', name: "Jamshedpur Central Relief HQ", pos: [22.815, 86.185], slots: 420, capacity: "35%" },
  { id: 102, region: 'JHARKHAND_WB', name: "Sonari Relief Camp", pos: [22.825, 86.155], slots: 180, capacity: "70%" },
  { id: 103, region: 'JHARKHAND_WB', name: "Telco Stadium Safe Zone", pos: [22.775, 86.245], slots: 600, capacity: "20%" },
  { id: 201, region: 'ASSAM', name: "Guwahati Stadium Complex", pos: [26.1850, 91.7500], slots: 850, capacity: "45%" },
  { id: 301, region: 'BIHAR', name: "Patna Disaster Station", pos: [25.6100, 85.1400], slots: 950, capacity: "40%" },
  { id: 401, region: 'MAHARASHTRA', name: "Bandra Kurla Base", pos: [19.0600, 72.8650], slots: 1200, capacity: "30%" },
  { id: 501, region: 'TAMIL_NADU', name: "Chennai Nehru Stadium", pos: [13.0850, 80.2780], slots: 1100, capacity: "25%" },
  { id: 601, region: 'KERALA', name: "Kochi Marine Relief", pos: [9.9800, 76.2800], slots: 700, capacity: "40%" },
  { id: 701, region: 'DELHI', name: "Yamuna Sports Hub", pos: [28.6650, 77.3050], slots: 900, capacity: "50%" },
];

const STATIC_FLOOD_ZONES = [
  { id: 1, name: "Subarnarekha & Kharkai Breach", severity: "CRITICAL (3.2m)", color: "#dc2626", coordinates: [[22.80, 86.14], [22.84, 86.17], [22.81, 86.23], [22.77, 86.18]] },
  { id: 2, name: "Brahmaputra Inundation Zone", severity: "CRITICAL (4.1m)", color: "#dc2626", coordinates: [[26.1, 91.5], [26.8, 93.2], [27.4, 94.8], [26.5, 93.8], [25.9, 92.0]] },
];

export default function MapDashboard() {
  const [activeRegionKey, setActiveRegionKey] = useState('JHARKHAND_WB');
  const [userLoc, setUserLoc] = useState(REGIONS.JHARKHAND_WB.defaultUser);
  const [targetShelter, setTargetShelter] = useState(ALL_SHELTERS[0]);
  const [customPins, setCustomPins] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  
  const [roadRouteCoords, setRoadRouteCoords] = useState([]);
  const [routeStats, setRouteStats] = useState({ distance: null, duration: null, loading: false, isCompromised: false });


  // --- SOS DISPATCH & RESCUE STATE ---
  const [sosRequests, setSosRequests] = useState([]);

  // Simulates incoming online/offline SOS ping received by rescue team
  const handleIncomingSOS = () => {
    const newSOS = {
      id: `SOS_${Date.now()}`,
      name: "Stranded Citizen (Critical Flood Zone)",
      pos: [22.8200, 86.1800], // Victim coordinates across Mango Bridge
      status: "PENDING",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setSosRequests(prev => [...prev, newSOS]);
    alert("CRITICAL: New SOS beacon received at Rescue Dispatch. Pin plotted on map.");
  };


  // Combine static hardcoded zones with dynamically generated live weather zones
  const activeFloodZones = STATIC_FLOOD_ZONES;

  const fetchRoadRoute = useCallback(async (startPos, endPos, currentHazards) => {
    if (!startPos || !endPos) return;
    setRouteStats(prev => ({ ...prev, loading: true, isCompromised: false }));

    try {
      const start = `${startPos[1]},${startPos[0]}`;
      const end = `${endPos[1]},${endPos[0]}`;
      const url = `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const routeGeoJson = route.geometry.coordinates; 
        
        let routeHitsHazard = false;

        // Check the OSRM route against each active flood polygon.
        // This is kept local so the map does not need another runtime dependency.
        const segmentIntersects = (a, b, c, d) => {
          const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
          const onSegment = (p, q, r) =>
            Math.min(p[0], r[0]) <= q[0] && q[0] <= Math.max(p[0], r[0]) &&
            Math.min(p[1], r[1]) <= q[1] && q[1] <= Math.max(p[1], r[1]);
          const c1 = cross(a, b, c);
          const c2 = cross(a, b, d);
          const c3 = cross(c, d, a);
          const c4 = cross(c, d, b);
          if (((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) &&
              ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0))) return true;
          return (c1 === 0 && onSegment(a, c, b)) ||
                 (c2 === 0 && onSegment(a, d, b)) ||
                 (c3 === 0 && onSegment(c, a, d)) ||
                 (c4 === 0 && onSegment(c, b, d));
        };

        const pointInPolygon = (point, polygon) => {
          let inside = false;
          for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const xi = polygon[i][0], yi = polygon[i][1];
            const xj = polygon[j][0], yj = polygon[j][1];
            const intersects = ((yi > point[1]) !== (yj > point[1])) &&
              point[0] < ((xj - xi) * (point[1] - yi)) / ((yj - yi) || Number.EPSILON) + xi;
            if (intersects) inside = !inside;
          }
          return inside;
        };

        for (const zone of currentHazards) {
          const polygon = zone.coordinates.map(c => [c[1], c[0]]);
          const closedPolygon = [...polygon, polygon[0]];
          for (let i = 1; i < routeGeoJson.length; i += 1) {
            const routeStart = routeGeoJson[i - 1];
            const routeEnd = routeGeoJson[i];
            for (let j = 1; j < closedPolygon.length; j += 1) {
              if (segmentIntersects(routeStart, routeEnd, closedPolygon[j - 1], closedPolygon[j])) {
                routeHitsHazard = true;
                break;
              }
            }
            if (routeHitsHazard || pointInPolygon(routeStart, polygon)) break;
          }
          if (routeHitsHazard) break;
        }

        const leafletCoords = routeGeoJson.map(c => [c[1], c[0]]);
        setRoadRouteCoords(leafletCoords);
        setRouteStats({
          distance: (route.distance / 1000).toFixed(1),
          loading: false,
          isCompromised: routeHitsHazard 
        });
      }
    } catch (err) {
      console.error("OSRM Error", err);
    }
  }, []);
  // Re-calculate route when location, shelter, OR weather zones change
  useEffect(() => {
    if (userLoc && targetShelter) {
      fetchRoadRoute(userLoc, targetShelter.pos, activeFloodZones);
    }
  }, [userLoc, targetShelter,  fetchRoadRoute]);

  const handleRegionChange = (regionKey) => {
    setActiveRegionKey(regionKey);
    const reg = REGIONS[regionKey];
    setUserLoc(reg.defaultUser);
    setTargetShelter(ALL_SHELTERS.find(s => s.region === regionKey) || ALL_SHELTERS[0]);
    // Clear dynamic weather when changing regions
  };


     

  const handleAddPin = (coords) => {
    setCustomPins((prev) => [
      ...prev,
      {
        id: Date.now(),
        pos: coords,
        label: `Citizen Hazard #${prev.length + 1}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  };

  const visibleShelters = activeRegionKey === 'ALL_INDIA' ? ALL_SHELTERS : ALL_SHELTERS.filter(s => s.region === activeRegionKey);
  const activeBoundPoints = roadRouteCoords.length > 0 ? roadRouteCoords : [userLoc, targetShelter.pos];

 return (
    <div className="relative w-full h-[650px] rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700">
      
      {/* Top Floating Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/95 backdrop-blur-md p-2 rounded-xl border border-slate-700 pointer-events-auto">
          <label className="text-[11px] font-bold text-amber-400 uppercase tracking-wider pl-1">Region:</label>
          <select
            value={activeRegionKey}
            onChange={(e) => handleRegionChange(e.target.value)}
            className="bg-slate-800 text-white text-xs font-semibold rounded-lg px-2.5 py-1.5 border border-slate-600 focus:outline-none cursor-pointer"
          >
            {Object.entries(REGIONS).map(([key, value]) => (
              <option key={key} value={key}>{value.name}</option>
            ))}
          </select>
        </div>
      </div>

    {/* Shelter Drawer */}
     <div className="absolute top-3 right-3 z-[1000] w-[300px] bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-2xl border border-slate-700 pointer-events-auto">
        {/* Header */}
        <div 
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className="px-3 py-2 bg-slate-800 flex items-center justify-between cursor-pointer rounded-t-xl border-b border-slate-700"
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-bold text-[11px] uppercase tracking-wider text-slate-200">Safe Shelters ({visibleShelters.length})</span>
          </div>
          <span className="text-[10px] font-bold text-slate-400 bg-slate-700 px-1.5 py-0.5 rounded">
            {isDrawerOpen ? 'Hide ▲' : 'Show ▼'}
          </span>
        </div>

        {isDrawerOpen && (
          <div className="p-2 space-y-2">
            {/* Route & Hazard Alert Status */}
            {targetShelter && (
              <div className={`p-2 rounded-lg border text-xs ${
                routeStats.isCompromised ? 'bg-red-950/90 border-red-500 text-red-200' : 'bg-blue-950/90 border-blue-500 text-blue-200'
              }`}>
                <div className="flex justify-between items-center font-bold">
                  <span className={routeStats.isCompromised ? 'text-red-400 font-black' : 'text-blue-400 font-black'}>
                    {routeStats.isCompromised ? '⚠️ FATAL HAZARD' : '🗺️ ROAD ROUTE'}
                  </span>
                  <span className="font-mono text-white font-black text-xs">
                    {routeStats.loading ? '...' : `${routeStats.distance} km`}
                  </span>
                </div>
                {routeStats.isCompromised && (
                  <p className="text-[10px] text-red-300 font-semibold mt-1 leading-tight">
                    Route crosses active flood corridor.
                  </p>
                )}
              </div>
            )}

            {/* Scrollable Shelters List */}
            <div className="space-y-1 max-h-[75px] overflow-y-auto pr-1">
              {visibleShelters.map((shelter) => {
                const isSelected = targetShelter?.id === shelter.id;
                return (
                  <div
                    key={shelter.id}
                    onClick={() => setTargetShelter(shelter)}
                    className={`p-1.5 rounded-md border cursor-pointer flex items-center justify-between gap-1 transition-all ${
                      isSelected ? 'bg-emerald-950 border-emerald-500' : 'bg-slate-800/80 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-[11px] font-bold text-slate-100 truncate">{shelter.name}</h4>
                      <p className="text-[9px] text-emerald-400 font-semibold">{shelter.slots} slots</p>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      isSelected ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {isSelected ? 'Active' : 'Route'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <MapContainer center={REGIONS.JHARKHAND_WB.center} zoom={12} scrollWheelZoom={true} className="w-full h-full">
        <FitRouteBounds coords={activeBoundPoints} />
        <MapClickHandler onMapClick={handleAddPin} />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
        {/* Dynamic SOS Victim Markers */}
        
        
        {/* Render ALL Active Flood Zones (Static + Dynamic Weather) */}
        {activeFloodZones.map((zone) => (
          <Polygon 
            key={zone.id} 
            positions={zone.coordinates} 
            pathOptions={{ color: zone.color, fillColor: zone.color, fillOpacity: 0.35, weight: 2 }} 
          >
            <Popup>
              <div className="text-xs space-y-1">
                <strong className="text-red-600 font-bold block">{zone.name}</strong>
                <span>Status: {zone.severity}</span>
              </div>
            </Popup>
          </Polygon>
        ))}

        {visibleShelters.map((shelter) => (
          <Marker key={shelter.id} position={shelter.pos} icon={shelterIcon} eventHandlers={{ click: () => setTargetShelter(shelter) }}>
            <Popup>
              <strong className="text-emerald-700 text-xs block">{shelter.name}</strong>
            </Popup>
          </Marker>
        ))}

        {userLoc && (
          <Marker position={userLoc} icon={userIcon}>
            <Popup><strong className="text-blue-600 text-xs block">Your Location</strong></Popup>
          </Marker>
        )}

        {roadRouteCoords.length > 0 && (
          <Polyline 
            positions={roadRouteCoords} 
            pathOptions={{ 
              color: routeStats.isCompromised ? '#ef4444' : '#2563eb', 
              weight: 6, opacity: 0.9, lineJoin: 'round',
              dashArray: routeStats.isCompromised ? null : '10, 10'
            }} 
          />
        )}
      </MapContainer>
    </div>
  );
}