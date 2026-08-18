export interface MapLegendProps {
  /** Rescue map only — adds the SOS pin entry. Default false keeps the citizen map legend unchanged. */
  showSOSEntry?: boolean;
}

/**
 * Compact legend explaining the map's visual language. Kept as a
 * small static overlay rather than a full panel — this phase only
 * needs the map to be readable, not configurable.
 */
export function MapLegend({ showSOSEntry = false }: MapLegendProps) {
  return (
    <div className="absolute bottom-3 left-3 z-[400] rounded-md border border-ink-200 bg-white/95 px-3 py-2 text-xs text-ink-700 shadow-sm">
      <p className="mb-1.5 font-semibold text-ink-900">Legend</p>
      <ul className="flex flex-col gap-1">
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-sm border border-ink-600" style={{ backgroundColor: "var(--color-ink-400)", opacity: 0.5 }} />
          Affected area
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "var(--color-warn-600)" }} />
          Risk zone (moderate–severe)
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--color-safe-600)" }} />
          Shelter
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--color-critical-600)" }} />
          Hospital
        </li>
        {showSOSEntry && (
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm border border-white"
              style={{ backgroundColor: "var(--color-critical-600)", transform: "rotate(45deg)" }}
            />
            SOS incident (color = severity)
          </li>
        )}
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-white" style={{ backgroundColor: "var(--color-ops-600)" }} />
          Your location
        </li>
      </ul>
    </div>
  );
}
