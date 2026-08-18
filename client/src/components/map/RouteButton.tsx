import { Navigation } from "lucide-react";
import { Button } from "../common";
import type { Shelter } from "../../types";

/** Button for opening or confirming the currently calculated safe road route. */
export interface RouteButtonProps {
  targetShelter?: Shelter | null;
  onRequestRoute?: (shelterId?: string) => void;
  disabled?: boolean;
}

export function RouteButton({ targetShelter, onRequestRoute, disabled }: RouteButtonProps) {
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={disabled}
      onClick={() => onRequestRoute?.(targetShelter?.id)}
    >
      <Navigation size={16} />
      Safe route
    </Button>
  );
}
