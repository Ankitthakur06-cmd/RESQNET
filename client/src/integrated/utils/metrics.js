// Small helper for turning a (current, previous) pair into a display-ready
// percentage change. Isolated here (same pattern as utils/geo.js) so every
// KPI trend badge in the app uses identical rounding/sign rules instead of
// each component inventing its own.

// percentageChange = ((current - previous) / previous) * 100
export function percentChange(current, previous) {
  if (current == null || previous == null || previous === 0) return null;
  const change = ((current - previous) / previous) * 100;
  return {
    value: Math.round(change * 10) / 10, // one decimal place
    direction: change >= 0 ? "up" : "down",
  };
}

// Ready-to-render "↑ 12.4%" / "↓ 3.1%" string, or null if it can't be
// computed (e.g. no previous-period value yet).
export function formatPercentChange(current, previous) {
  const pct = percentChange(current, previous);
  if (!pct) return null;
  const arrow = pct.direction === "up" ? "↑" : "↓";
  return `${arrow} ${Math.abs(pct.value)}%`;
}
