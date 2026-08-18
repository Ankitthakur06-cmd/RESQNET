import { useState } from "react";
import { PhoneCall } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { Card, Button } from "../components/common";
import { SOSLevelGrid, SOSConfirmModal } from "../components/sos";
import type { SOSLevel } from "../types";

type GuestSOSStatus = "IDLE" | "CONFIRMING" | "NOT_CONNECTED";

/**
 * Guest SOS — intentionally local-only. Guests can view and use the
 * same level-selection interface as citizens (urgency is a core
 * reason guest mode exists), but there is no account to attach a
 * request to and no defined backend contract for anonymous
 * submissions. This page never imports sosApi/sosStore or calls
 * apiClient — that's what keeps it honestly distinct from the
 * authenticated citizen flow in pages/SOSPage.tsx, rather than
 * inventing guest backend behavior that doesn't exist.
 */
export function GuestSOSPage() {
  const [selectedLevel, setSelectedLevel] = useState<SOSLevel | null>(null);
  const [status, setStatus] = useState<GuestSOSStatus>("IDLE");

  function handleSelect(level: SOSLevel) {
    setSelectedLevel(level);
    setStatus("IDLE");
  }

  return (
    <Layout>
      <h1 className="mb-1 text-2xl font-bold text-ink-900">SOS</h1>
      <p className="mb-6 text-sm text-ink-600">
        Guest access — select the level that matches your situation right now.
      </p>

      <Card className="mb-4">
        <p className="mb-3 text-sm font-semibold text-ink-900">Severity level</p>
        <SOSLevelGrid selectedLevel={selectedLevel} onSelect={handleSelect} />
      </Card>

      {selectedLevel && status === "IDLE" && (
        <Button variant="critical" size="lg" fullWidth onClick={() => setStatus("CONFIRMING")}>
          Send SOS
        </Button>
      )}

      {status === "NOT_CONNECTED" && (
        <Card>
          <div
            role="alert"
            className="flex items-start gap-3 rounded-md border border-critical-100 bg-critical-100/40 p-4 text-sm text-critical-700"
          >
            <PhoneCall size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Guest SOS delivery isn't connected yet.</p>
              <p className="mt-1">
                This request was not sent anywhere. If you're in danger right now, contact your
                local emergency services directly instead of waiting on this app.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => setStatus("IDLE")}>
            Back
          </Button>
        </Card>
      )}

      <SOSConfirmModal
        isOpen={status === "CONFIRMING"}
        level={selectedLevel ?? "LEVEL_1"}
        onConfirm={() => setStatus("NOT_CONNECTED")}
        onCancel={() => setStatus("IDLE")}
        isSending={false}
        note="Guest SOS isn't connected to emergency responders yet — sign in isn't required to use this screen, but sending isn't available yet either."
      />
    </Layout>
  );
}
