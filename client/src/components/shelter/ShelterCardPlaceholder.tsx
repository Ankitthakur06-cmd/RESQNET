import { Home } from "lucide-react";
import { Card } from "../common";
import type { Shelter } from "../../types";

/** Placeholder for a shelter/hospital list-item card. */
export interface ShelterCardProps {
  shelter?: Shelter;
}

export function ShelterCardPlaceholder(_props: ShelterCardProps) {
  return (
    <Card className="flex flex-col items-center gap-2 text-center">
      <Home size={28} className="text-safe-600" />
      <p className="font-semibold text-ink-900">Shelters</p>
      <p className="text-sm text-ink-600">Shelter listing and nearest-shelter lookup are not implemented yet.</p>
    </Card>
  );
}
