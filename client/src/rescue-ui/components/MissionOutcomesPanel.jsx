import React from 'react';
import { PieChart } from 'lucide-react';

const OUTCOME_CLASS = {
  SUCCESSFULLY_COMPLETED: 'outcome-SUCCESSFULLY_COMPLETED',
  ASSISTED_TRANSFERRED: 'outcome-ASSISTED_TRANSFERRED',
  ESCALATED: 'outcome-ESCALATED',
  CANCELLED: 'outcome-CANCELLED',
};

export default function MissionOutcomesPanel({ outcomes, loading }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <PieChart size={15} />
          Mission Outcomes
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading outcomes…</div>}

      {!loading && outcomes && (
        <div className="rh-outcomes-list">
          {outcomes.map((o) => (
            <div className="rh-outcome-row" key={o.key}>
              <span className={`rh-outcome-dot ${OUTCOME_CLASS[o.key]}`} />
              <span className="rh-outcome-label">{o.label}</span>
              <span className="rh-outcome-count">{o.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
