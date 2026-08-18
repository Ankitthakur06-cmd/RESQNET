import React from 'react';
import { ListChecks, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function ResponseOverviewPanel({ overview, loading }) {
  const cards = overview
    ? [
        { label: 'Total Missions', value: overview.total, icon: ListChecks },
        { label: 'Completed', value: overview.completed, icon: CheckCircle2 },
        { label: 'Critical', value: overview.critical, icon: AlertTriangle },
      ]
    : [];

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">Response Overview</div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading response overview…</div>}

      {!loading && overview && (
        <div className="rh-kpi-grid">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div className="kpi-card" key={c.label}>
                <div className="kpi-icon"><Icon size={16} /></div>
                <div className="kpi-label">{c.label}</div>
                <div className="kpi-value">{c.value}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
