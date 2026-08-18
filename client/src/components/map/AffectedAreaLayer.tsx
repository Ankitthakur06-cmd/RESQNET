import { Polygon, Popup } from "react-leaflet";
import { polygonToLatLngRings } from "../../utils/geo";
import type { AffectedArea } from "../../types";

/**
 * Confirmed affected areas use a single neutral dashed style,
 * deliberately distinct from RiskLayer's traffic-scale colors so the
 * two layers don't visually blend into "everything is red".
 */
const AFFECTED_AREA_STYLE = {
  color: "var(--color-ink-600)",
  fillColor: "var(--color-ink-400)",
  fillOpacity: 0.2,
  weight: 2,
  dashArray: "6 4",
};

/** Renders confirmed affected-area polygons on the map. */
export interface AffectedAreaLayerProps {
  areas: AffectedArea[];
}

export function AffectedAreaLayer({ areas }: AffectedAreaLayerProps) {
  return (
    <>
      {areas.map((area) => (
        <Polygon
          key={area.id}
          positions={polygonToLatLngRings(area.geometry)}
          pathOptions={AFFECTED_AREA_STYLE}
        >
          <Popup>
            <p className="font-semibold">{area.areaName}</p>
            {area.description && <p>{area.description}</p>}
            {typeof area.peopleAffectedEstimate === "number" && (
              <p>Estimated people affected: {area.peopleAffectedEstimate}</p>
            )}
          </Popup>
        </Polygon>
      ))}
    </>
  );
}
