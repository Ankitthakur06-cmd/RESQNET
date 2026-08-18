import React from 'react';
import { FileText, Loader2, MapPin, Phone, Users } from 'lucide-react';
import { SeverityChip, StatusChip } from './Badges';

const NEXT_STATUS = {
  ASSIGNED: { value: 'EN_ROUTE', label: 'Mark En Route' },
  EN_ROUTE: { value: 'ON_SCENE', label: 'Mark On Scene' },
  ON_SCENE: { value: 'RESOLVED', label: 'Complete Assistance' },
};

function statusClass(status) {
  return status || 'PENDING';
}

export default function SosDetailsPanel({
  assignment,
  loading,
  error,
  selected,
  selectedLoading,
  selectedError,
  currentUserId,
  assigning,
  updatingStatus,
  actionError,
  onAssign,
  onAdvanceStatus,
}) {
  const incident = selected || assignment;
  const isSelectedAssignedToMe =
    incident && currentUserId && incident.assignedRescueTeamId === currentUserId;
  const next = incident ? NEXT_STATUS[statusClass(incident.status)] : null;

  return (
    <div className="card card-pad sos-details-panel">
      <div className="card-header">
        <div className="card-title sos-details-title">
          <FileText size={14} />
          SOS Response
          {incident && <span className="ongoing-tag">{incident.status === 'RESOLVED' ? 'Completed' : 'Live'}</span>}
        </div>
        {incident && <SeverityChip severity={
          incident.level === 'LEVEL_4' ? 'CRITICAL' :
          incident.level === 'LEVEL_3' ? 'HIGH' :
          incident.level === 'LEVEL_2' ? 'MODERATE' : 'LOW'
        } />}
      </div>

      {(loading || selectedLoading) && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <Loader2 size={18} className="spin" />
          <span>Loading SOS details…</span>
        </div>
      )}

      {!loading && !selectedLoading && (error || selectedError) && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <span>{error || selectedError}</span>
        </div>
      )}

      {!loading && !selectedLoading && !error && !selectedError && !incident && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <span>Click an incoming SOS above to review it and respond.</span>
        </div>
      )}

      {!loading && !selectedLoading && incident && (
        <>
          <div className="sos-details-row">
            <div>
              <div className="sos-details-label">SOS ID</div>
              <div className="sos-details-value">{incident.id}</div>
            </div>
            <div>
              <div className="sos-details-label">Status</div>
              <div className="sos-details-value">{incident.status.replace('_', ' ')}</div>
            </div>
          </div>

          <div className="sos-details-row">
            <div>
              <div className="sos-details-label">Emergency</div>
              <div className="sos-details-value">{incident.emergencyType || 'Emergency assistance'}</div>
            </div>
            <div>
              <div className="sos-details-label">Citizen</div>
              <div className="sos-details-value">{incident.citizen?.name || 'Citizen'}</div>
            </div>
          </div>

          {incident.citizen?.phone && (
            <div className="sos-details-block">
              <div className="sos-details-label"><Phone size={12} style={{ display: 'inline', marginRight: 4 }} />Contact</div>
              <p className="sos-details-description">{incident.citizen.phone}</p>
            </div>
          )}

          <div className="sos-details-block">
            <div className="sos-details-label"><MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />Location</div>
            <p className="sos-details-description">
              {incident.lat != null && incident.lng != null
                ? `${incident.lat.toFixed(5)}, ${incident.lng.toFixed(5)}`
                : 'Location not shared'}
            </p>
          </div>

          <div className="sos-details-people">
            <div className="sos-people-cell">
              <span className="sos-people-num">{incident.peopleCount ?? 0}</span>
              <span className="sos-people-lbl"><Users size={12} style={{ display: 'inline' }} /> People</span>
            </div>
            <div className="sos-people-cell">
              <span className="sos-people-num">{incident.medicalRequirement ? 'Yes' : 'No'}</span>
              <span className="sos-people-lbl">Medical</span>
            </div>
            <div className="sos-people-cell">
              <span className="sos-people-num">{incident.evacuationRequired ? 'Yes' : 'No'}</span>
              <span className="sos-people-lbl">Evacuation</span>
            </div>
          </div>

          {incident.medicalNotes && (
            <div className="sos-details-block">
              <div className="sos-details-label">Medical Notes</div>
              <p className="sos-details-description">{incident.medicalNotes}</p>
            </div>
          )}

          <div style={{ marginTop: 10 }}>
            <StatusChip status={incident.status} />
          </div>

          {actionError && (
            <div className="empty-state" style={{ padding: '10px 8px', color: 'var(--critical-600)' }}>
              {actionError}
            </div>
          )}

          {incident.status === 'PENDING' && !incident.assignedRescueTeamId && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={assigning}
              onClick={onAssign}
              style={{ width: '100%', marginTop: 10 }}
            >
              {assigning ? 'Responding…' : 'Respond to SOS'}
            </button>
          )}

          {incident.status === 'PENDING' && incident.assignedRescueTeamId && !isSelectedAssignedToMe && (
            <div className="empty-state" style={{ padding: '10px 8px' }}>
              This SOS is already assigned to another rescue member.
            </div>
          )}

          {isSelectedAssignedToMe && next && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={updatingStatus}
              onClick={() => onAdvanceStatus(next.value)}
              style={{ width: '100%', marginTop: 10 }}
            >
              {updatingStatus ? 'Updating…' : next.label}
            </button>
          )}

          {incident.status === 'RESOLVED' && (
            <div className="empty-state" style={{ padding: '10px 8px' }}>
              Assistance completed. The SOS has been updated on the system.
            </div>
          )}
        </>
      )}
    </div>
  );
}
