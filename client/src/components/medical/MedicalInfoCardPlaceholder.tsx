import { HeartPulse } from "lucide-react";
import { Card } from "../common";
import type { MedicalInformation } from "../../types";

/**
 * Placeholder for a single verified-source medical info card. Real
 * implementation will render `content`, `warnings`, and the
 * mandatory source attribution — never invented content.
 */
export interface MedicalInfoCardProps {
  info?: MedicalInformation;
}

export function MedicalInfoCardPlaceholder(_props: MedicalInfoCardProps) {
  return (
    <Card className="flex flex-col items-center gap-2 text-center">
      <HeartPulse size={28} className="text-ops-700" />
      <p className="font-semibold text-ink-900">Medical Guide</p>
      <p className="text-sm text-ink-600">Verified-source medical content is not populated yet.</p>
    </Card>
  );
}
