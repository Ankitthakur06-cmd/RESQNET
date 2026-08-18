import { Polygon, Popup } from "react-leaflet";
import { polygonToLatLngRings } from "../../utils/geo";
import type { DisasterRisk, RiskLevel } from "../../types";

/**
 * Traffic-scale color per risk level, using the existing design
 * tokens. Deliberately NOT all red — SEVERE/HIGH read as distinct
 * from LOW/MODERATE so the map communicates gradient risk, not a
 * single alarm state.
 */
const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "var(--color-safe-600)",
  MODERATE: "var(--color-warn-600)",
  HIGH: "var(--color-critical-600)",
  SEVERE: "var(--color-critical-700)",
};

/** Renders flood-risk polygons on the map, colored by risk level. */
export interface RiskLayerProps {
  risks: DisasterRisk[];
}

export function RiskLayer({ risks }: RiskLayerProps) {
  return (
    <>
      {risks.map((risk) => {
        const color = RISK_COLORS[risk.riskLevel];
        return (
          <Polygon
            key={risk.id}
            positions={polygonToLatLngRings(risk.geometry)}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.3, weight: 2 }}
          >
            <Popup>
              <p className="font-semibold">{risk.areaName}</p>
              <p>Risk level: {risk.riskLevel}</p>
            </Popup>
          </Polygon>
        );
      })}
    </>
  );
}
