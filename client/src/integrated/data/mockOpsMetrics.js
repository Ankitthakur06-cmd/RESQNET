// -----------------------------------------------------------------------
// mockOpsMetrics — centralized command-center demo dataset backing the
// Dashboard's KPI cards, Live Response Data strip, Live Situational Map
// overlays, and Disaster-Affected Regions panel.
//
// Kept in ONE place (rather than scattered literals inside components) so
// numbers stay consistent across the dashboard — e.g. Units Deployed on
// the KPI card always matches Active Rescue Units above the map. Nothing
// outside services/ imports this file directly; every consumer reads it
// through a service (opsMetricsService, regionService, mapLayersService)
// so swapping this for a real backend later is a services-only change.
// -----------------------------------------------------------------------

// Current vs previous-24h snapshot for the three headline KPIs. The
// percentage badges on the Dashboard are CALCULATED from these two
// numbers (see utils/metrics.js) — never typed in as decoration.
export const kpiSnapshot = {
  current: {
    activeIncidents: 104,
    unitsDeployed: 58,
    sosUsersOnline: 214,
  },
  previous: {
    activeIncidents: 92,
    unitsDeployed: 53,
    sosUsersOnline: 184,
  },
};

// Regions currently under active disaster response. Feeds both the
// Disaster-Affected Regions panel and its "Track on Map" focus action.
// activeIncidents intentionally sums close to kpiSnapshot's city-wide
// total so the two panels never visibly contradict each other.
export const disasterRegions = [
  {
    id: "REG-01",
    name: "Mango Sector",
    disasterType: "Flood",
    severity: "CRITICAL",
    activeIncidents: 38,
    peopleAffected: 4200,
    center: { lat: 22.8046, lng: 86.2029 },
    zoom: 14,
  },
  {
    id: "REG-02",
    name: "Sakchi Sector",
    disasterType: "Building Collapse",
    severity: "HIGH",
    activeIncidents: 27,
    peopleAffected: 1850,
    center: { lat: 22.8, lng: 86.19 },
    zoom: 14,
  },
  {
    id: "REG-03",
    name: "Kadma Sector",
    disasterType: "Flash Flood",
    severity: "MEDIUM",
    activeIncidents: 21,
    peopleAffected: 960,
    center: { lat: 22.789, lng: 86.199 },
    zoom: 14,
  },
  {
    id: "REG-04",
    name: "Kuarmunda Belt",
    disasterType: "Landslide Risk",
    severity: "MEDIUM",
    activeIncidents: 18,
    peopleAffected: 640,
    center: { lat: 22.811, lng: 86.21 },
    zoom: 14,
  },
];

// Circle radius (meters) drawn per severity on the situational map — kept
// separate from the region records above since it's a map-rendering
// concern, not operational data.
export const SEVERITY_RADIUS_M = {
  CRITICAL: 1400,
  HIGH: 1000,
  MEDIUM: 700,
};

// Routes currently impassable — drawn as dashed lines on the situational
// map only, never inside a KPI/stat card.
export const blockedRoutes = [
  {
    id: "BLK-01",
    label: "NH-33 near Mango Bridge — waterlogged",
    coords: [
      [22.8065, 86.2005],
      [22.809, 86.2065],
    ],
  },
  {
    id: "BLK-02",
    label: "Sakchi–Bistupur Link Road — debris",
    coords: [
      [22.7995, 86.187],
      [22.8025, 86.1935],
    ],
  },
];

// Default map view used when there's no single active rescue to center on
// and no region has been selected via "Track on Map".
export const defaultMapView = {
  center: { lat: 22.801, lng: 86.199 },
  zoom: 13,
};
