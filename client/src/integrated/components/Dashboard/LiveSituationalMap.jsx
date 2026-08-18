import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { C } from "../../theme/colors";
import OperationalMap from "./OperationalMap";
import sosService from "../../services/sosService";
import facilityService from "../../services/facilityService";
import mapLayersService from "../../services/mapLayersService";
import useActiveRescue from "../../hooks/useActiveRescue";
import { defaultMapView } from "../../data/mockOpsMetrics";

// Statuses that should still show up as an open SOS marker on the map.
const OPEN_STATUSES = ["PENDING", "ACKNOWLEDGED", "TEAM ASSIGNED", "EN ROUTE", "RESCUE IN PROGRESS"];

// -----------------------------------------------------------------------
// LiveSituationalMap — clean geographic map only: SOS locations, rescue
// units, facilities, disaster zones, and blocked routes. No distance/ETA/
// rescue-unit stat overlays here (see LiveResponseData for those).
//
// Accepts an optional `focus` ({ center, zoom }) so the Disaster-Affected
// Regions panel's "Track on Map" action can recenter this map. Leaflet's
// MapContainer only reads `center`/`zoom` on first mount, so the map is
// deliberately re-keyed when the focus changes — a light, reliable way to
// recenter without wiring up imperative map controls.
// -----------------------------------------------------------------------

export default function LiveSituationalMap({ focus }) {
  const { rescue, route } = useActiveRescue();
  const [openSOS, setOpenSOS] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [zones, setZones] = useState([]);
  const [blockedRoutes, setBlockedRoutes] = useState([]);
  const [layersStatus, setLayersStatus] = useState("loading");

  useEffect(() => {
    let mounted = true;
    Promise.all([
      sosService.getAllSOS(),
      facilityService.getFacilities(),
      mapLayersService.getDisasterZones(),
      mapLayersService.getBlockedRoutes(),
    ])
      .then(([allSOS, allFacilities, disasterZones, routes]) => {
        if (!mounted) return;
        setOpenSOS(allSOS.filter((s) => OPEN_STATUSES.includes(s.status) && s.location?.latitude != null));
        setFacilities(allFacilities);
        setZones(disasterZones);
        setBlockedRoutes(routes);
        setLayersStatus("ready");
      })
      .catch(() => mounted && setLayersStatus("error"));
    return () => {
      mounted = false;
    };
  }, []);

  const teamMarkers = rescue?.assignedTeam ? [rescue.assignedTeam] : [];
  const sosMarkers = openSOS.map((s) => ({
    latitude: s.location.latitude,
    longitude: s.location.longitude,
    id: s.id,
    label: s.location.address,
  }));

  const view =
    focus ||
    (rescue
      ? {
          center: {
            lat: (rescue.location.latitude + rescue.assignedTeam.latitude) / 2,
            lng: (rescue.location.longitude + rescue.assignedTeam.longitude) / 2,
          },
          zoom: 13,
        }
      : defaultMapView);

  return (
    <div className="rounded-2xl overflow-hidden mb-6" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="px-5 pt-5 pb-3">
        <span className="text-[11px] font-bold tracking-wide" style={{ color: C.textFaint }}>
          LIVE SITUATIONAL MAP
        </span>
      </div>
      <div className="px-5 pb-5">
        {layersStatus === "loading" ? (
          <div className="flex items-center justify-center gap-2" style={{ height: 340, color: C.textFaint }}>
            <Loader2 size={16} className="animate-spin" /> Loading map…
          </div>
        ) : layersStatus === "error" ? (
          <div className="flex items-center justify-center" style={{ height: 340, color: C.critical }}>
            Unable to load map data.
          </div>
        ) : (
          <OperationalMap
            key={`${view.center.lat}-${view.center.lng}-${view.zoom}`}
            center={view.center}
            zoom={view.zoom}
            sosMarkers={sosMarkers}
            teamMarkers={teamMarkers}
            facilities={facilities}
            zones={zones}
            blockedRoutes={blockedRoutes}
            routeCoords={route?.coords}
            height={340}
          />
        )}
      </div>
    </div>
  );
}
