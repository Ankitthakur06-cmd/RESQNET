import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ShieldCheck, Users } from "lucide-react";
import { C, toneMap } from "../../theme/colors";
import opsMetricsService from "../../services/opsMetricsService";
import { percentChange } from "../../utils/metrics";
import LiveResponseData from "../../components/Dashboard/LiveResponseData";
import LiveSituationalMap from "../../components/Dashboard/LiveSituationalMap";
import DisasterRegionsCard from "../../components/Dashboard/DisasterRegionsCard";

// ---------------------------------------------------------------------------
// BhairavX — Operational Overview (Dashboard content only).
//
// The sidebar/top bar shell now lives in components/layout/AppShell.jsx and
// wraps this page via App.jsx's layout route, so this component renders
// only the main content area.
//
// Layout order (per the current dashboard structure requirements):
//   1. Live Response Data (dynamic strip — units, nearest unit, distance, ETA)
//   2. Live Situational Map (clean geographic map, no stat overlays)
//   3. KPI cards — Active Incidents / Units Deployed / SOS Users Online,
//      each with a calculated (not decorative) percentage change, shown
//      only once, below the map
//   4. Disaster-Affected Regions, with a working "Track on Map" action
//      that recenters the map above
// ---------------------------------------------------------------------------

function StatCard({ s }) {
  const tone = toneMap[s.tone];
  const Icon = s.icon;
  return (
    <div className="flex-1 min-w-[190px] rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-[11px] font-semibold tracking-wide" style={{ color: C.textFaint }}>{s.label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: tone.bg }}>
          <Icon size={16} color={tone.fg} strokeWidth={2.25} />
        </div>
      </div>
      <div className="text-[26px] font-bold leading-none mb-2.5" style={{ color: C.text }}>{s.value}</div>
      {s.sub && (
        <span
          className="inline-flex items-center text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
          style={{ color: tone.fg, background: tone.bg }}
        >
          {s.sub}
        </span>
      )}
      {s.subLabel && (
        <span className="text-[11px] ml-1.5" style={{ color: C.textFaint }}>{s.subLabel}</span>
      )}
    </div>
  );
}

export default function BhairavXDashboard() {
  const [kpi, setKpi] = useState(null); // { current, previous }
  const [kpiStatus, setKpiStatus] = useState("loading"); // loading | ready | error
  const [mapFocus, setMapFocus] = useState(null);
  const mapSectionRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    opsMetricsService.getKpiSnapshot().then((snap) => {
      if (!mounted) return;
      setKpi(snap);
      setKpiStatus("ready");
    }).catch(() => mounted && setKpiStatus("error"));
    return () => { mounted = false; };
  }, []);

  const handleTrackRegion = (region) => {
    setMapFocus({ center: region.center, zoom: region.zoom });
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Percentage badges are CALCULATED from current vs previous — never a
  // hardcoded decorative number — and each metric gets its own figure.
  const stats = useMemo(() => {
    if (!kpi) return [];
    const { current, previous } = kpi;
    const build = (label, key, icon, tone) => {
      const pct = percentChange(current[key], previous[key]);
      return {
        label,
        value: current[key],
        icon,
        tone,
        sub: pct ? `${pct.direction === "up" ? "↑" : "↓"} ${Math.abs(pct.value)}%` : null,
        subLabel: pct ? "from previous 24h" : null,
      };
    };
    return [
      build("ACTIVE INCIDENTS", "activeIncidents", AlertTriangle, "warning"),
      build("UNITS DEPLOYED", "unitsDeployed", ShieldCheck, "brand"),
      build("SOS USERS ONLINE", "sosUsersOnline", Users, "purple"),
    ];
  }, [kpi]);

  return (
    <div className="p-4 md:p-7">
      <div className="mb-6">
        <h1 className="text-[24px] font-extrabold">Operational Overview</h1>
        <p className="text-[13.5px] mt-1" style={{ color: C.textMuted }}>
          Real-time disaster response monitoring and strategic resource deployment.
        </p>
      </div>

      {/* 1. Live Response Data */}
      <LiveResponseData />

      {/* 2. Live Situational Map */}
      <div ref={mapSectionRef}>
        <LiveSituationalMap focus={mapFocus} />
      </div>

      {/* 3. KPI cards — single instance, below the map */}
      <div className="flex flex-wrap gap-4 mb-6">
        {kpiStatus === "error" && (
          <p className="text-[12.5px]" style={{ color: C.critical }}>Unable to load dashboard metrics.</p>
        )}
        {stats.map((s) => <StatCard key={s.label} s={s} />)}
      </div>

      {/* 4. Disaster-Affected Regions */}
      <DisasterRegionsCard onTrack={handleTrackRegion} />
    </div>
  );
}
