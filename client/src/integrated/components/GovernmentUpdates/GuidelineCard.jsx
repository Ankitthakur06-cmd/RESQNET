import React from "react";
import { Waves, Flame, Activity, Wind, Mountain, Zap, CheckCircle2, XCircle } from "lucide-react";
import { C, toneMap } from "../../theme/colors";
import TrustBadge from "./TrustBadge";

// Category -> icon shown large in the illustration banner. Kept in one
// place so it's easy to see every category is covered.
const categoryIcon = {
  Flood: Waves,
  Fire: Flame,
  Earthquake: Activity,
  Cyclone: Wind,
  Landslide: Mountain,
  Lightning: Zap,
};

export default function GuidelineCard({ guideline }) {
  const Icon = categoryIcon[guideline.category] || Waves;
  const tone = toneMap[guideline.illustrationTone] || toneMap.brand;

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      {/* Icon illustration banner — stands in for a category photo so each
          guideline has a strong visual anchor at a glance. */}
      <div className="h-28 flex items-center justify-center" style={{ background: tone.bg }}>
        <Icon size={44} color={tone.fg} strokeWidth={1.75} />
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[15px] font-bold">{guideline.category}</span>
        </div>
        <div className="mb-4">
          <TrustBadge authority={guideline.authority} />
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-1.5 mb-2">
            <CheckCircle2 size={14} color={C.success} strokeWidth={2.25} />
            <span className="text-[12px] font-bold tracking-wide" style={{ color: C.success }}>DO</span>
          </div>
          <ul className="space-y-1.5">
            {guideline.dos.map((d, i) => (
              <li key={i} className="text-[12.5px] leading-snug pl-1" style={{ color: C.textMuted }}>
                • {d}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <XCircle size={14} color={C.critical} strokeWidth={2.25} />
            <span className="text-[12px] font-bold tracking-wide" style={{ color: C.critical }}>DON'T</span>
          </div>
          <ul className="space-y-1.5">
            {guideline.donts.map((d, i) => (
              <li key={i} className="text-[12.5px] leading-snug pl-1" style={{ color: C.textMuted }}>
                • {d}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
