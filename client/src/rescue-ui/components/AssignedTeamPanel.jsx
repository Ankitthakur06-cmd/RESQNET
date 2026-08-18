import React from 'react';
import { Users, Loader2 } from 'lucide-react';

const STATUS_META = {
  AVAILABLE: { label: 'Available', className: 'team-status-AVAILABLE' },
  ON_OPERATION: { label: 'On Operation', className: 'team-status-ON_OPERATION' },
  CRITICAL: { label: 'Critical', className: 'team-status-CRITICAL' },
  OFFLINE: { label: 'Offline', className: 'team-status-OFFLINE' },
};

export default function AssignedTeamPanel({ team, loading, error }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Users size={15} />
          My Assigned Team
        </div>
      </div>

      {loading && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <Loader2 size={20} className="spin" />
          <span>Loading team…</span>
        </div>
      )}

      {!loading && error && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <span>Unable to load your assigned team.</span>
        </div>
      )}

      {!loading && !error && !team && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <span>You are not currently assigned to a team.</span>
        </div>
      )}

      {!loading && !error && team && (
        <>
          <div className="team-top-row">
            <div className="assign-id" style={{ fontSize: 17 }}>{team.unitName}</div>
            {(() => {
              const meta = STATUS_META[team.status] || { label: team.status, className: '' };
              return (
                <span className={`team-status-chip ${meta.className}`}>
                  <span className="team-status-dot" />
                  {meta.label}
                </span>
              );
            })()}
          </div>

          <div className="assign-field-grid" style={{ marginTop: 12 }}>
            <div>
              <div className="field-label">Emergency</div>
              <div className="field-value">{team.emergency}</div>
            </div>
            <div>
              <div className="field-label">Team Leader</div>
              <div className="field-value">{team.teamLeader}</div>
            </div>
          </div>

          <div className="field-label" style={{ marginTop: 16, marginBottom: 6 }}>Members</div>
          <div className="team-members-list">
            {team.members.map((m) => (
              <div className="team-member-row" key={m.name}>
                <span>{m.name}</span>
                <span className="team-member-role">{m.role}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
