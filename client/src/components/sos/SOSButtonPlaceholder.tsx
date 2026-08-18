import { Siren } from "lucide-react";
import { Card } from "../common";

/**
 * Placeholder for the future SOS trigger UI (level selection,
 * location, people count, medical/evacuation flags). Establishes
 * the folder so the SOS feature phase has a clear home.
 */
export function SOSButtonPlaceholder() {
  return (
    <Card className="flex flex-col items-center gap-2 text-center">
      <Siren size={28} className="text-critical-600" />
      <p className="font-semibold text-ink-900">SOS</p>
      <p className="text-sm text-ink-600">Emergency SOS workflow is not implemented yet.</p>
    </Card>
  );
}
