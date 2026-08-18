// Frontend-only priority estimation. This mirrors the kind of scoring
// logic a backend would eventually own — kept isolated here so it can be
// deleted/replaced by a server-calculated value without touching the UI.

const EMERGENCY_WEIGHT = {
  Fire: 15,
  Earthquake: 15,
  "Building Collapse": 15,
  "Medical Emergency": 12,
  Flood: 10,
  Landslide: 10,
  Cyclone: 8,
  "Road Accident": 8,
  Other: 5,
};

export function calculatePriority({
  emergencyType,
  peopleAffected = 0,
  trapped = 0,
  injured = 0,
  children = 0,
  elderly = 0,
}) {
  let score = 0;
  score += Number(trapped) * 15;
  score += Number(injured) * 10;
  score += Number(peopleAffected) * 3;
  score += Number(children) * 5;
  score += Number(elderly) * 5;
  score += EMERGENCY_WEIGHT[emergencyType] ?? 5;

  score = Math.min(100, Math.round(score));

  let priority = "LOW";
  if (score >= 70) priority = "CRITICAL";
  else if (score >= 45) priority = "HIGH";
  else if (score >= 20) priority = "MODERATE";

  return { priorityScore: score, priority };
}