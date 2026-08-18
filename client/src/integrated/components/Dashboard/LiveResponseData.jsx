import React, { useEffect, useState } from "react";
import { ShieldCheck, Route as RouteIcon, Clock3, Loader2 } from "lucide-react";
import { C } from "../../theme/colors";
import opsMetricsService from "../../services/opsMetricsService";
import useActiveRescue from "../../hooks/useActiveRescue";
import { percentChange } from "../../utils/metrics";

// -----------------------------------------------------------------------
// LiveResponseData — separate KPI cards shown ABOVE the situational map
// with the operational numbers (active units, distance, ETA) that used
// to be shown as overlay text on the map card itself.
//
// "Active Rescue Units" comes from the same centralized ops snapshot as
// the Units Deployed KPI card below the map, so the two numbers never
// contradict each other — its % badge is calculated the same way too
// (current vs previous 24h). Distance / ETA come from the current
// user's active rescue (shared with the map via useActiveRescue) and
// update automatically as that data changes — nothing here is
// hardcoded.
// -----------------------------------------------------------------------

function KpiCard({ icon: Icon, label, value, sub, badge, loading }) {
  return (
    <div className="flex-1 min-w-[190px] rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-[11px] font-semibold tracking-wide" style={{ color: C.textFaint }}>{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: C.brandDim }}>
          {loading ? (
            <Loader2 size={16} className="animate-spin" color={C.brand} strokeWidth={2.25} />
          ) : (
            <Icon size={16} color={C.brand} strokeWidth={2.25} />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-[22px] font-bold leading-none truncate" style={{ color: C.text }}>{value}</span>
        {badge && (
          <span
            className="inline-flex items-center text-[11px] font-semibold px-1.5 py-0.5 rounded-md shrink-0"
            style={{ color: badge.direction === "up" ? C.success : C.critical, background: badge.direction === "up" ? C.successDim : C.criticalDim }}
          >
            {badge.direction === "up" ? "↑" : "↓"} {Math.abs(badge.value)}%
          </span>
        )}
      </div>
      {sub && (
        <span className="text-[11px]" style={{ color: C.textMuted }}>{sub}</span>
      )}
    </div>
  );
}

export default function LiveResponseData() {
  const [kpi, setKpi] = useState(null); // { current, previous }
  const { status, route } = useActiveRescue();

  useEffect(() => {
    let mounted = true;
    opsMetricsService.getKpiSnapshot().then((snap) => {
      if (mounted) setKpi(snap);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const unitsDeployed = kpi?.current?.unitsDeployed ?? null;
  const unitsPct = kpi ? percentChange(kpi.current.unitsDeployed, kpi.previous.unitsDeployed) : null;

  // "Arriving by" wall-clock time, derived from the live ETA — recomputed
  // on every render so it stays accurate as durationMin updates.
  const arrivalClock =
    route?.durationMin != null
      ? new Date(Date.now() + route.durationMin * 60000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : null;

  const routeSourceLabel = route?.source === "road" ? "Road route" : route?.source === "estimate" ? "Straight-line estimate" : null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold tracking-wide" style={{ color: C.textFaint }}>
          LIVE RESPONSE DATA
        </span>
        {status === "loading" && <Loader2 size={14} className="animate-spin" color={C.textFaint} />}
      </div>

      <div className="flex flex-wrap gap-4">
        <KpiCard
          icon={ShieldCheck}
          label="ACTIVE RESCUE UNITS"
          value={unitsDeployed ?? "—"}
          sub="Currently deployed"
          badge={unitsPct}
        />
        <KpiCard
          icon={RouteIcon}
          label="DISTANCE"
          value={route?.distanceKm != null ? `${route.distanceKm.toFixed(1)} km` : "—"}
          sub={routeSourceLabel ?? (status === "empty" ? "No active rescue right now" : "\u00A0")}
        />
        <KpiCard
          icon={Clock3}
          label="EXPECTED ARRIVAL"
          value={route?.durationMin != null ? `${route.durationMin} min` : "—"}
          sub={arrivalClock ? `Arriving by ${arrivalClock}` : status === "empty" ? "No active rescue right now" : "\u00A0"}
        />
      </div>

      {route?.source === "estimate" && (
        <p className="text-[11px] mt-3" style={{ color: C.textFaint }}>
          Road routing service unavailable — showing a straight-line distance/ETA estimate.
        </p>
      )}
    </div>
  );
}
