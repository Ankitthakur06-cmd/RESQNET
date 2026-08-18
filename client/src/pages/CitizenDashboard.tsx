import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Siren, HeartPulse, Home, LocateFixed, ShieldCheck, Clock } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Card, Badge, Loader, ErrorMessage, Button } from "../components/common";
import { TeammateMap, RouteButton } from "../components/map";
import { useDisasterStore } from "../store/disasterStore";
import { useMapStore } from "../store/mapStore";
import { ROUTES } from "../routes/paths";
import { ALL_SHELTERS } from "../components/map/teammateMapData";
import type { RiskLevel, SOSRequest } from "../types";
import { sosApi } from "../api/sosApi";

const RISK_ORDER: RiskLevel[] = ["SEVERE", "HIGH", "MODERATE", "LOW"];
const RISK_BADGE_TONE: Record<RiskLevel, "safe" | "warning" | "critical"> = {
  LOW: "safe",
  MODERATE: "warning",
  HIGH: "critical",
  SEVERE: "critical",
};

/**
 * Primary emergency overview screen. Renders usefully whether or not
 * location permission is granted, and never blocks on geolocation.
 */
export function CitizenDashboard() {
  const { riskLayers, affectedAreas, isLoading, error, fetchRiskLayers, fetchAffectedAreas } =
    useDisasterStore();
  const {
    setUserLocation,
    setCenter,
  } = useMapStore();

  const [locationStatus, setLocationStatus] = useState<"idle" | "requesting" | "granted" | "denied" | "unsupported">(
    "idle",
  );
  const [mapRoute, setMapRoute] = useState<{
    shelter: { id: number; name: string; pos: [number, number]; slots: number; capacity: string } | null;
    distance: string | null;
    duration: number | null;
    loading: boolean;
    isCompromised: boolean;
  }>({
    shelter: ALL_SHELTERS[0],
    distance: null,
    duration: null,
    loading: true,
    isCompromised: false,
  });
  const [latestSOS, setLatestSOS] = useState<SOSRequest | null>(null);
  const [sosLoading, setSOSLoading] = useState(true);

  // Keep the citizen's latest SOS status current without changing the
  // existing rescue workflow. The backend remains the source of truth.
  useEffect(() => {
    let active = true;

    const loadLatestSOS = async () => {
      const response = await sosApi.getMySOSRequests();
      if (!active) return;
      if (response.success && response.data) {
        setLatestSOS(response.data[0] ?? null);
      }
      setSOSLoading(false);
    };

    void loadLatestSOS();
    const timer = window.setInterval(() => void loadLatestSOS(), 10000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);


  // Load map data once on mount — mock/API branching lives in the stores.
  useEffect(() => {
    void fetchRiskLayers();
    void fetchAffectedAreas();
  }, [fetchRiskLayers, fetchAffectedAreas]);

  // Single-shot geolocation. Never watches continuously, never sends
  // coordinates anywhere, never logs them — they're only used locally
  // to place the marker and recenter the map.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setLocationStatus("unsupported");
      return;
    }

    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
          capturedAt: new Date().toISOString(),
        });
        setCenter({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationStatus("granted");
      },
      () => {
        // Denied or unavailable — dashboard stays fully usable at the default center.
        setLocationStatus("denied");
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
    // Intentionally runs once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const highestRisk = useMemo(() => {
    for (const level of RISK_ORDER) {
      const match = riskLayers.find((risk) => risk.riskLevel === level);
      if (match) return match;
    }
    return null;
  }, [riskLayers]);



  const handleMapRouteUpdate = useCallback((route: typeof mapRoute) => {
    setMapRoute(route);
  }, []);

  const handleRouteRequest = useCallback(() => {
    // The map already calculates and renders the live road route.
    // This button simply confirms that the route currently shown is the active safe-route view.
  }, []);

  const sosUpdate = latestSOS
    ? ({
        PENDING: {
          title: "SOS received",
          message: "Your request is in the rescue queue. A team has not accepted it yet.",
        },
        ASSIGNED: {
          title: "Rescue team assigned",
          message: latestSOS.assignedRescueTeamName
            ? `${latestSOS.assignedRescueTeamName} has accepted your SOS.`
            : "A rescue team has accepted your SOS.",
        },
        EN_ROUTE: {
          title: "Rescue team is on the way",
          message: "The assigned rescue team is travelling to assist you.",
        },
        ON_SCENE: {
          title: "Rescue team has arrived",
          message: "The assigned rescue team has reached the incident.",
        },
        RESOLVED: {
          title: "Assistance completed",
          message: "The rescue team has marked this SOS as resolved.",
        },
      } as const)[latestSOS.status]
    : null;

  return (
    <Layout withSidebar>
      <h1 className="mb-1 text-2xl font-bold text-ink-900">Disaster Dashboard</h1>
      <p className="mb-6 text-sm text-ink-600">Your current risk status, map, and quick actions.</p>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          {error && <ErrorMessage message={error} />}

          <TeammateMap onRouteUpdate={handleMapRouteUpdate} />

          {locationStatus === "denied" && (
            <p className="text-xs text-ink-600">
              Location access is off, so the map is centered on the default area. You can still see
              all risk zones, affected areas, and shelters.
            </p>
          )}
          {locationStatus === "unsupported" && (
            <p className="text-xs text-ink-600">
              This browser doesn't support location access. The map is centered on the default area.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <p className="mb-1 text-sm font-semibold text-ink-900">Highest reported risk</p>
            {isLoading && <Loader label="Loading risk data" />}
            {!isLoading && highestRisk && (
              <div className="flex flex-col gap-1.5">
                <Badge tone={RISK_BADGE_TONE[highestRisk.riskLevel]}>{highestRisk.riskLevel} risk</Badge>
                <p className="text-sm text-ink-600">{highestRisk.areaName}</p>
              </div>
            )}
            {!isLoading && !highestRisk && (
              <p className="text-sm text-ink-600">No active risk zones reported right now.</p>
            )}
          </Card>

          <Card>
            <p className="mb-1 text-sm font-semibold text-ink-900">Affected areas</p>
            {!isLoading && affectedAreas.length === 0 && (
              <p className="text-sm text-ink-600">No affected areas reported right now.</p>
            )}
            <ul className="flex flex-col gap-2">
              {affectedAreas.map((area) => (
                <li key={area.id} className="text-sm text-ink-600">
                  <span className="font-medium text-ink-900">{area.areaName}</span>
                  {typeof area.peopleAffectedEstimate === "number" && (
                    <span> — est. {area.peopleAffectedEstimate} people affected</span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <p className="mb-1 text-sm font-semibold text-ink-900">Nearest shelter</p>
            {!mapRoute.shelter && <Loader label="Loading nearest shelter route" />}
            {mapRoute.shelter && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-ink-900">{mapRoute.shelter.name}</p>
                <p className="text-xs text-ink-600">
                  {mapRoute.loading
                    ? "Calculating the road route…"
                    : mapRoute.distance
                      ? `${mapRoute.distance} km by road${mapRoute.duration ? ` · about ${mapRoute.duration} min` : ""}`
                      : "Road route unavailable right now."}
                </p>

                {mapRoute.distance && !mapRoute.loading && (
                  <div className={`rounded-md border px-3 py-2 text-xs ${
                    mapRoute.isCompromised
                      ? "border-critical-100 bg-critical-100 text-critical-700"
                      : "border-ops-100 bg-ops-100 text-ops-700"
                  }`}>
                    <span className="font-semibold">
                      {mapRoute.isCompromised
                        ? "⚠ Route crosses an active flood corridor."
                        : "✓ Safe road route is shown on the map."}
                    </span>
                  </div>
                )}

                <RouteButton
                  targetShelter={null}
                  disabled={mapRoute.loading || !mapRoute.distance}
                  onRequestRoute={handleRouteRequest}
                />
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mb-1 text-sm font-semibold text-ink-900">Latest SOS update</p>
                {sosLoading && <Loader label="Checking your SOS status" />}
                {!sosLoading && !latestSOS && (
                  <p className="text-sm text-ink-600">No SOS requests yet.</p>
                )}
                {!sosLoading && latestSOS && sosUpdate && (
                  <>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="rounded-full bg-ops-100 px-2.5 py-1 text-[11px] font-bold uppercase text-ops-700">
                        {latestSOS.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink-900">{sosUpdate.title}</p>
                    <p className="mt-1 text-xs leading-5 text-ink-600">{sosUpdate.message}</p>
                    {latestSOS.assignedRescueTeamName && (
                      <p className="mt-2 text-xs text-ink-600">
                        <span className="font-semibold text-ink-900">Responder:</span>{" "}
                        {latestSOS.assignedRescueTeamName}
                        {latestSOS.assignedTeamNumber ? ` · Team ${latestSOS.assignedTeamNumber}` : ""}
                      </p>
                    )}
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-500">
                      <Clock size={12} />
                      Updated {new Date(latestSOS.updatedAt).toLocaleString()}
                    </p>
                    <Link
                      to={ROUTES.citizenSOS}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-ops-700"
                    >
                      <ShieldCheck size={14} />
                      View SOS details
                    </Link>
                  </>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <p className="mb-2 text-sm font-semibold text-ink-900">Quick actions</p>
            <div className="flex flex-col gap-2">
              <Link to={ROUTES.citizenSOS}>
                <Button variant="critical" fullWidth>
                  <Siren size={16} />
                  Go to SOS
                </Button>
              </Link>
              <Link to={ROUTES.citizenMedical}>
                <Button variant="secondary" fullWidth>
                  <HeartPulse size={16} />
                  Medical Guide
                </Button>
              </Link>
              <Link to={ROUTES.citizenShelters}>
                <Button variant="secondary" fullWidth>
                  <Home size={16} />
                  All Shelters
                </Button>
              </Link>
            </div>
            {locationStatus === "granted" && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-safe-600">
                <LocateFixed size={14} />
                Using your current location
              </p>
            )}
            {locationStatus === "requesting" && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-600">
                <MapPin size={14} />
                Requesting location…
              </p>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
}
