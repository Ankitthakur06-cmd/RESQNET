import React from 'react';
import { Truck, Package, LifeBuoy, ListChecks } from 'lucide-react';
import { formatClockTime } from '../services/timeService';

const TYPE_ICON = { UNITS: Truck, RESOURCES: Package, OTHER: LifeBuoy };

const STATUS_META = {
  REQUESTED: { label: 'Requested', className: 'req-status-REQUESTED' },
  ACKNOWLEDGED: { label: 'Acknowledged', className: 'req-status-ACKNOWLEDGED' },
  APPROVED: { label: 'Approved', className: 'req-status-APPROVED' },
  DISPATCHED: { label: 'Dispatched', className: 'req-status-DISPATCHED' },
  COMPLETED: { label: 'Completed', className: 'req-status-COMPLETED' },
  DECLINED: { label: 'Declined', className: 'req-status-DECLINED' },
};

export default function ActiveRequestsPanel({ requests, loading, error }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <ListChecks size={15} />
          Active Requests
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading requests…</div>}
      {!loading && error && <div className="empty-state" style={{ padding: '14px 8px' }}>Unable to load requests.</div>}
      {!loading && !error && (!requests || requests.length === 0) && (
        <div className="empty-state" style={{ padding: '14px 8px' }}>No active requests.</div>
      )}

      {!loading && !error && requests && requests.map((r) => {
        const Icon = TYPE_ICON[r.type] || ListChecks;
        const meta = STATUS_META[r.status] || { label: r.status, className: '' };
        return (
          <div className="active-request-item" key={r.id}>
            <span className="active-request-icon"><Icon size={15} /></span>
            <div className="active-request-body">
              <div className="active-request-top">
                <span className="active-request-label">{r.label}</span>
                <span className={`req-status-chip ${meta.className}`}>{meta.label}</span>
              </div>
              <div className="active-request-meta">
                {r.quantity ? <span>{r.quantity} unit{r.quantity > 1 ? 's' : ''}</span> : null}
                {r.etaMinutes ? <span>ETA: {r.etaMinutes} min</span> : null}
                <span>Sent: {formatClockTime(r.createdAt)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
