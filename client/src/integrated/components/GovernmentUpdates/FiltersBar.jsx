import React from "react";
import { C } from "../../theme/colors";

// -----------------------------------------------------------------------
// FiltersBar — category pills (All / Alerts / Advisories / Guidelines)
// plus two simple, optional refinements (Disaster Type, Severity), kept
// intentionally minimal per the "don't overcomplicate filtering" brief.
//
// A "Notifications" category was listed alongside these in the original
// brief, but the module only has three real content types (Alerts &
// Warnings, Public Advisories, Safety Guidelines) — there's nothing a
// "Notifications" filter would show, so it's left out rather than
// shipping a chip that always renders empty.
// -----------------------------------------------------------------------

export const CATEGORY_OPTIONS = [
  { key: "all", label: "All" },
  { key: "alerts", label: "Alerts" },
  { key: "advisories", label: "Advisories" },
  { key: "guidelines", label: "Guidelines" },
];

export const DISASTER_TYPES = ["Flood", "Fire", "Earthquake", "Cyclone", "Landslide", "Lightning", "Heavy Rainfall"];
export const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM"];

const selectStyle = {
  padding: "8px 10px",
  borderRadius: 10,
  border: `1px solid ${C.border}`,
  background: C.panel,
  fontSize: 12.5,
  color: C.text,
  outline: "none",
};

export default function FiltersBar({ category, onCategoryChange, disasterType, onDisasterTypeChange, severity, onSeverityChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      {CATEGORY_OPTIONS.map((opt) => {
        const isActive = category === opt.key;
        return (
          <button
            key={opt.key}
            onClick={() => onCategoryChange(opt.key)}
            className="text-[12.5px] font-semibold px-4 py-2 rounded-full transition-colors"
            style={{
              background: isActive ? C.brand : C.panel,
              color: isActive ? "#fff" : C.textMuted,
              border: `1px solid ${isActive ? C.brand : C.border}`,
            }}
          >
            {opt.label}
          </button>
        );
      })}

      <div className="ml-0 sm:ml-2 flex items-center gap-2">
        <select style={selectStyle} value={disasterType} onChange={(e) => onDisasterTypeChange(e.target.value)}>
          <option value="">All disaster types</option>
          {DISASTER_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select style={selectStyle} value={severity} onChange={(e) => onSeverityChange(e.target.value)}>
          <option value="">All severities</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
