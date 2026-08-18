import React from "react";
import { MapPin, Clock, ExternalLink, Megaphone } from "lucide-react";
import { C } from "../../theme/colors";
import TrustBadge from "./TrustBadge";

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function AdvisoryCard({ advisory }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div className="flex items-start gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: C.brandDim }}>
          <Megaphone size={16} color={C.brand} strokeWidth={2.25} />
        </div>
        <div className="min-w-0">
          <span className="text-[14.5px] font-bold leading-snug">{advisory.title}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-3 ml-[3px]">
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md" style={{ background: C.bg, color: C.textMuted, border: `1px solid ${C.border}` }}>
          {advisory.hazardType}
        </span>
        <TrustBadge authority={advisory.source} />
      </div>

      <p className="text-[12.5px] leading-relaxed mb-4" style={{ color: C.textMuted }}>
        {advisory.description}
      </p>

      <div className="flex flex-wrap gap-x-5 gap-y-2 mb-4">
        <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
          <MapPin size={13} color={C.textFaint} />
          <span>{advisory.affectedArea}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.textMuted }}>
          <Clock size={13} color={C.textFaint} />
          <span>{formatDate(advisory.date)}</span>
        </div>
      </div>

      <a
        href={advisory.sourceUrl}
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
