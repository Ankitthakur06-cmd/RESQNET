import { HeartPulse, MapPin, Phone, Users } from "lucide-react";
import { Badge, Button, Card, ErrorMessage, Loader } from "../common";
import type { SOSDetailRecord } from "../../types";
import {
  SOS_LEVEL_LABELS,
  SOS_NEXT_STATUS,
  SOS_STATUS_BADGE_TONE,
  SOS_STATUS_LABELS,
} from "../../utils/constants";

export interface SOSDetailPanelProps {
  sos: SOSDetailRecord | null;
  loading: boolean;
  loadError: string | null;
  /** The signed-in rescue-team member's own user id, to distinguish
   *  "assigned to me" from "assigned to someone else". */
  currentUserId: string | null;
  assigning: boolean;
  assignError: string | null;
  onAssign: () => void;
  updatingStatus: boolean;
  statusUpdateError: string | null;
  onAdvanceStatus: () => void;
}

/**
 * Full detail + operational actions for whichever SOS incident is
 * currently selected (from the map or the queue list). Renders
 * nothing selected as an inline hint rather than a full EmptyState,
 * since this panel always sits next to the queue list which already
 * explains what to do.
 */
export function SOSDetailPanel({
  sos,
  loading,
  loadError,
  currentUserId,
  assigning,
  assignError,
  onAssign,
  updatingStatus,
  statusUpdateError,
  onAdvanceStatus,
}: SOSDetailPanelProps) {
  if (loading) {
    return (
      <Card>
        <Loader label="Loading incident..." />
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card>
        <ErrorMessage message={loadError} />
      </Card>
    );
  }

  if (!sos) {
    return (
      <Card>
        <p className="text-sm text-ink-600">Select an incident from the map or queue to see details.</p>
      </Card>
    );
  }

  const isAssignedToMe = sos.assignedRescueTeamId === currentUserId;
  const isAssignedToOther = Boolean(sos.assignedRescueTeamId) && !isAssignedToMe;
  const nextStatus = SOS_NEXT_STATUS[sos.status];

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-ink-600">{sos.citizen.name}</p>
          <p className="text-lg font-bold text-ink-900">{SOS_LEVEL_LABELS[sos.level]}</p>
        </div>
        <Badge tone={SOS_STATUS_BADGE_TONE[sos.status]}>{SOS_STATUS_LABELS[sos.status]}</Badge>
      </div>

      <dl className="flex flex-col gap-2 text-sm text-ink-700">
        <div className="flex items-center gap-2">
          <Users size={16} className="shrink-0 text-ink-400" />
          <dt className="sr-only">People count</dt>
          <dd>{sos.peopleCount} {sos.peopleCount === 1 ? "person" : "people"}</dd>
        </div>

        {sos.citizen.phone && (
          <div className="flex items-center gap-2">
            <Phone size={16} className="shrink-0 text-ink-400" />
            <dt className="sr-only">Contact</dt>
            <dd>{sos.citizen.phone}</dd>
          </div>
        )}

        <div className="flex items-center gap-2">
          <MapPin size={16} className="shrink-0 text-ink-400" />
          <dt className="sr-only">Location</dt>
          <dd>
            {sos.lat !== undefined && sos.lng !== undefined
              ? `${sos.lat.toFixed(5)}, ${sos.lng.toFixed(5)}${
                  sos.locationAccuracyMeters ? ` (±${Math.round(sos.locationAccuracyMeters)}m)` : ""
                }`
              : "Not shared"}
          </dd>
        </div>

        {sos.medicalRequirement && (
          <div className="flex items-start gap-2">
            <HeartPulse size={16} className="mt-0.5 shrink-0 text-critical-600" />
            <dt className="sr-only">Medical requirement</dt>
            <dd>
              Medical assistance needed
              {sos.medicalNotes && <span className="block text-xs text-ink-600">{sos.medicalNotes}</span>}
            </dd>
          </div>
        )}

        {sos.evacuationRequired && (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Evacuation</dt>
            <dd className="text-critical-700 font-medium">Evacuation required</dd>
          </div>
        )}
      </dl>

      {isAssignedToOther && (
        <p className="text-xs text-ink-600">This incident is assigned to another responder.</p>
      )}

      {assignError && <ErrorMessage message={assignError} />}
      {statusUpdateError && <ErrorMessage message={statusUpdateError} />}

      {sos.status === "PENDING" && !isAssignedToOther && (
        <Button variant="critical" fullWidth disabled={assigning} onClick={onAssign}>
          {assigning ? "Assigning..." : "Assign to me"}
        </Button>
      )}

      {isAssignedToMe && nextStatus && (
        <Button variant="primary" fullWidth disabled={updatingStatus} onClick={onAdvanceStatus}>
          {updatingStatus ? "Updating..." : `Mark as ${SOS_STATUS_LABELS[nextStatus]}`}
        </Button>
      )}
    </Card>
  );
}
