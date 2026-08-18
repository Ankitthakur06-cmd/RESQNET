import React from "react";
import { MapPin, Clock, CalendarX2, ExternalLink } from "lucide-react";
import { C, toneMap } from "../../theme/colors";
import TrustBadge from "./TrustBadge";

const severityTone = {
  CRITICAL: "critical",
  HIGH: "warning",
  MEDIUM: "brand",
};

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function AlertCard({ alert }) {
  const tone = toneMap[severityTone[alert.severity]] || toneMap.brand;

  return (
    <div className="rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <span className="text-[14.5px] font-bold leading-snug">{alert.title}</span>
        <span
          className="text-[10.5px] font-bold px-2 py-1 rounded-md shrink-0"
          style={{ background: tone.bg, color: tone.fg }}
        >
          {alert.severity}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md" style={{ background: C.bg, color: C.textMuted, border: `1px solid ${C.border}` }}>
          {alert.disasterType}
        </span>
        <TrustBadge authority={alert.sourceAuthority} />
      </div>

      <p className="text-[12.5px] leading-relaxed mb-4" style={{ color: C.textMuted }}>
        {alert.description}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
          <MapPin size={13} color={C.textFaint} />
          <span className="truncate">{alert.affectedArea}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
          <Clock size={13} color={C.textFaint} />
          <span>Issued {formatDateTime(alert.issuedAt)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
          <CalendarX2 size={13} color={C.textFaint} />
          <span>Valid until {formatDateTime(alert.validUntil)}</span>
        </div>
      </div>

      <a
        href={alert.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-bold px-3.5 py-2 rounded-xl"
        style={{ background: C.brandDim, color: C.brand }}
      >
        View Official Source <ExternalLink size={13} />
      </a>
    </div>
  );
}
