import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { C, toneMap } from "../../theme/colors";
import alertService from "../../services/alertService";

const severityTone = {
  CRITICAL: "critical",
  HIGH: "warning",
  MEDIUM: "brand",
};

function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs} hr ago`;
}

export default function ActiveAlertsDropdown({ onClose }) {
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    let mounted = true;
    alertService
      .getActiveAlerts()
      .then((data) => {
        if (!mounted) return;
        setAlerts(data);
        setStatus("ready");
      })
      .catch(() => mounted && setStatus("error"));
    return () => { mounted = false; };
  }, []);

  return (
    <>
      {/* Click-outside backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden z-50"
        style={{ background: C.panel, border: `1px solid ${C.border}`, boxShadow: "0 8px 24px rgba(20,30,60,0.14)" }}
      >
        <div className="px-4 py-3" style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
          <span className="text-[13.5px] font-bold">Active Alerts</span>
        </div>

        {status === "loading" && (
          <div className="flex items-center justify-center gap-2 py-8" style={{ color: C.textFaint }}>
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        )}

        {status === "error" && (
          <p className="text-[12.5px] py-6 text-center" style={{ color: C.critical }}>Unable to load alerts.</p>
        )}

        {status === "ready" && alerts.length === 0 && (
          <p className="text-[12.5px] py-6 text-center" style={{ color: C.textFaint }}>No active alerts right now.</p>
        )}

        {status === "ready" && alerts.length > 0 && (
          <div className="max-h-80 overflow-y-auto">
            {alerts.map((a) => {
              const tone = toneMap[severityTone[a.severity]] || toneMap.brand;
              return (
                <div key={a.id} className="px-4 py-3" style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold" style={{ color: C.text }}>{a.disasterType}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: tone.bg, color: tone.fg }}>
                      {a.severity}
                    </span>
                  </div>
                  <div className="text-[12px] mt-0.5" style={{ color: C.textMuted }}>{a.location}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: C.textFaint }}>{timeAgo(a.occurredAt)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
