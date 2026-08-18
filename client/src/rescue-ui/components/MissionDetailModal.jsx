import React from 'react';
import Modal from './Modal';
import { SeverityChip, StatusChip } from './Badges';
import { getResponseMinutes, getArrivalMinutes, getRescueMinutes } from '../services/missionStatsService';
import { formatDurationMin, formatClockTime } from '../services/timeService';

const OUTCOME_LABELS = {
  SUCCESSFULLY_COMPLETED: 'Successfully Completed',
  ASSISTED_TRANSFERRED: 'Assisted / Transferred',
  ESCALATED: 'Escalated',
  CANCELLED: 'Cancelled',
};

function TimeRow({ label, value }) {
  return (
    <div className="mdm-time-row">
      <span className="mdm-time-label">{label}</span>
      <span className="mdm-time-value">{value ? formatClockTime(value) : '—'}</span>
    </div>
  );
}

export default function MissionDetailModal({ mission, onClose }) {
  if (!mission) return null;
  const t = mission.timestamps || {};

  return (
    <Modal title={`Mission ${mission.id}`} onClose={onClose} width={560}>
      <div className="mdm-top-row">
        <SeverityChip severity={mission.severity} />
        <StatusChip status={mission.status} />
        {mission.outcome && (
          <span className="mdm-outcome-tag">{OUTCOME_LABELS[mission.outcome] || mission.outcome}</span>
        )}
      </div>

      <div className="assign-field-grid" style={{ marginTop: 14 }}>
        <div>
          <div className="field-label">Emergency</div>
          <div className="field-value">{mission.emergencyType}</div>
        </div>
        <div>
          <div className="field-label">Location</div>
          <div className="field-value">{mission.location?.address}</div>
        </div>
        <div>
          <div className="field-label">Team</div>
          <div className="field-value">{mission.team}</div>
        </div>
        <div>
          <div className="field-label">Team Members</div>
          <div className="field-value">{(mission.teamMembers || []).join(', ')}</div>
        </div>
      </div>

      <div className="field-label" style={{ marginTop: 18, marginBottom: 6 }}>Timeline</div>
      <div className="mdm-timeline">
        <TimeRow label="SOS Created" value={t.sosCreatedAt} />
        <TimeRow label="Assigned" value={t.assignedAt} />
        <TimeRow label="Acknowledged" value={t.acknowledgedAt} />
        <TimeRow label="Dispatched" value={t.dispatchedAt} />
        <TimeRow label="Arrived" value={t.arrivedAt} />
        <TimeRow label="Completed" value={t.completedAt} />
      </div>

      <div className="mdm-duration-row">
        <div className="mdm-duration-cell">
          <span className="mdm-duration-value">{formatDurationMin(getResponseMinutes(mission))}</span>
          <span className="mdm-duration-label">Response Duration</span>
        </div>
        <div className="mdm-duration-cell">
          <span className="mdm-duration-value">{formatDurationMin(getArrivalMinutes(mission))}</span>
          <span className="mdm-duration-label">Arrival Duration</span>
        </div>
        <div className="mdm-duration-cell">
          <span className="mdm-duration-value">{formatDurationMin(getRescueMinutes(mission))}</span>
          <span className="mdm-duration-label">Rescue Duration</span>
        </div>
      </div>

      <div className="assign-field-grid" style={{ marginTop: 16 }}>
        <div>
          <div className="field-label">People Assisted</div>
          <div className="field-value">{mission.peopleAssisted ?? 0}</div>
        </div>
        <div>
          <div className="field-label">Resources Used</div>
          <div className="field-value">{mission.resourcesUsed?.length ? mission.resourcesUsed.join(', ') : 'None'}</div>
        </div>
        <div>
          <div className="field-label">Obstacles Reported</div>
          <div className="field-value">{mission.obstaclesReported?.length ? mission.obstaclesReported.join(', ') : 'None'}</div>
        </div>
        <div>
          <div className="field-label">Assistance Requested</div>
          <div className="field-value">{mission.assistanceRequested?.length ? mission.assistanceRequested.join(', ') : 'None'}</div>
        </div>
      </div>
    </Modal>
  );
}
