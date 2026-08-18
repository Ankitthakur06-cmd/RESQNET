import React, { useEffect, useState } from "react";
import { Loader2, MapPin, Users, AlertTriangle } from "lucide-react";
import { C, toneMap } from "../../theme/colors";
import regionService from "../../services/regionService";

// -----------------------------------------------------------------------
// DisasterRegionsCard — operational summary of currently affected regions.
// Each region shows its disaster type, severity, active incident count,
// and people affected, and a working "Track on Map" action that recenters
// the Live Situational Map above (via the onTrack callback from
// Dashboard.jsx) rather than being a non-functional placeholder button.
// -----------------------------------------------------------------------

const severityTone = {
  CRITICAL: "critical",
  HIGH: "warning",
  MEDIUM: "brand",
};

const severityEmoji = {
  CRITICAL: "🔴",
  HIGH: "🟠",
  MEDIUM: "🟡",
};

export default function DisasterRegionsCard({ onTrack }) {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [regions, setRegions] = useState([]);

  useEffect(() => {
    let mounted = true;
    regionService
      .getRegions()
      .then((data) => {
        if (!mounted) return;
        setRegions(data);
        setStatus("ready");
      })
      .catch(() => mounted && setStatus("error"));
    return () => { mounted = false; };
  }, []);

  return (
    <div className="rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[15px] font-bold">Disaster-Affected Regions</span>
        {status === "ready" && (
          <span className="text-[11px] font-semibold" style={{ color: C.textFaint }}>
            {regions.length} active zones
          </span>
        )}
      </div>

      {status === "loading" && (
        <div className="flex items-center justify-center gap-2 py-10" style={{ color: C.textFaint }}>
          <Loader2 size={16} className="animate-spin" /> Loading regions…
        </div>
      )}

      {status === "error" && (
        <p className="text-[12.5px] py-6 text-center" style={{ color: C.critical }}>Unable to load region data.</p>
      )}

      {status === "ready" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {regions.map((r) => {
            const tone = toneMap[severityTone[r.severity]] || toneMap.brand;
            return (
              <div
                key={r.id}
                className="rounded-xl p-4 flex flex-col gap-3"
                style={{ background: C.bg, border: `1px solid ${C.border}` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold truncate" style={{ color: C.text }}>{r.name}</div>
                    <div className="text-[12px] mt-0.5" style={{ color: C.textMuted }}>{r.disasterType}</div>
                  </div>
                  <span
                    className="shrink-0 flex items-center gap-1 text-[10.5px] font-bold px-2 py-1 rounded-md"
                    style={{ color: tone.fg, background: tone.bg }}
                  >
                    {severityEmoji[r.severity]} {r.severity}
                  </span>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
                    <AlertTriangle size={13} color={tone.fg} />
                    <span style={{ fontWeight: 700, color: C.text }}>{r.activeIncidents}</span> incidents
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
                    <Users size={13} />
                    <span style={{ fontWeight: 700, color: C.text }}>{r.peopleAffected.toLocaleString()}</span> affected
                  </div>
                </div>

                <button
                  onClick={() => onTrack?.(r)}
                  className="flex items-center justify-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-lg mt-1 transition-colors"
                  style={{ background: C.brandDim, color: C.brand }}
                >
                  <MapPin size={13} /> Track on Map
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
