import React, { useMemo } from 'react';
import { Clock3 } from 'lucide-react';
import { StatusChip } from './Badges';
import { formatRelativeTime } from '../services/timeService';

export default function RecentActivityPanel({ missions, loading, now, onSelectMission }) {
  const recent = useMemo(() => {
    return [...(missions || [])]
      .sort((a, b) => new Date(b.timestamps?.sosCreatedAt) - new Date(a.timestamps?.sosCreatedAt))
      .slice(0, 5);
  }, [missions]);

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Clock3 size={15} />
          Recent Activity
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading recent activity…</div>}

      {!loading && recent.length === 0 && (
        <div className="empty-state" style={{ padding: '14px 8px' }}>No recent missions.</div>
      )}

      {!loading && recent.map((m) => (
        <button type="button" className="rh-activity-row" key={m.id} onClick={() => onSelectMission(m)}>
          <div className="rh-activity-main">
            <span className="rh-activity-id">{m.id}</span>
            <span className="rh-activity-type">{m.emergencyType} — {m.location?.address}</span>
          </div>
          <div className="rh-activity-side">
            <StatusChip status={m.status} />
            <span className="rh-activity-time">{formatRelativeTime(m.timestamps?.sosCreatedAt, now)}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
