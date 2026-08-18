import { CheckCircle2 } from "lucide-react";
import { Loader, ErrorMessage } from "../common";
import type { SOSDeliveryStatus } from "../../types";

interface SOSDeliveryStatusPanelProps {
  status: SOSDeliveryStatus;
  error?: string | null;
  onRetry?: () => void;
}

/**
 * Renders only for the states that follow a confirmed send attempt
 * (SENDING / SENT / ACKNOWLEDGED / FAILED). IDLE and CONFIRMING
 * render nothing here — those are handled by the level grid and the
 * confirm modal respectively. SENT/ACKNOWLEDGED only ever appear when
 * `status` was actually set from a real backend response — see
 * store/sosStore.ts, which never sets either optimistically.
 */
export function SOSDeliveryStatusPanel({ status, error, onRetry }: SOSDeliveryStatusPanelProps) {
  if (status === "SENDING") {
    return <Loader label="Sending SOS..." />;
  }

  if (status === "SENT" || status === "ACKNOWLEDGED") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-md border border-safe-100 bg-safe-100/60 p-4 text-sm text-safe-600"
      >
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
        <p>
          {status === "ACKNOWLEDGED"
            ? "Your SOS was received and acknowledged by a responder."
            : "Your SOS was received by the server."}
        </p>
      </div>
    );
  }

  if (status === "FAILED") {
    return <ErrorMessage message={error ?? "Failed to send SOS."} onRetry={onRetry} />;
  }

  // QUEUED is reserved for future offline support — not reachable yet.
  return null;
}
