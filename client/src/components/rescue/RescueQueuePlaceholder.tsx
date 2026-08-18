import { ShieldAlert } from "lucide-react";
import { Card } from "../common";

/**
 * Placeholder for the future rescue-team operational view (active
 * SOS queue, team assignment, resource inventory). Internal-only —
 * never rendered for guests or citizens.
 */
export function RescueQueuePlaceholder() {
  return (
    <Card className="flex flex-col items-center gap-2 text-center">
      <ShieldAlert size={28} className="text-critical-600" />
      <p className="font-semibold text-ink-900">Rescue Operations</p>
      <p className="text-sm text-ink-600">Active SOS queue and team assignment are not implemented yet.</p>
    </Card>
  );
}
