import React from 'react';
import { Gauge } from 'lucide-react';
import { formatDurationMin } from '../services/timeService';

export default function ResponsePerformancePanel({ performance, loading }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Gauge size={15} />
          Response Performance
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading performance…</div>}

      {!loading && performance && (
        <div className="rh-perf-list">
          <div className="rh-perf-row">
            <div>
              <div className="rh-perf-title">Average Response Time</div>
              <div className="rh-perf-def">Time from SOS creation to responder acknowledgement.</div>
            </div>
            <div className="rh-perf-value">{formatDurationMin(performance.avgResponseMin)}</div>
          </div>

          <div className="rh-perf-row">
            <div>
              <div className="rh-perf-title">Average Arrival Time</div>
              <div className="rh-perf-def">Time from dispatch to arrival at the incident.</div>
            </div>
            <div className="rh-perf-value">{formatDurationMin(performance.avgArrivalMin)}</div>
          </div>

          <div className="rh-perf-row">
            <div>
              <div className="rh-perf-title">Mission Completion Rate</div>
              <div className="rh-perf-def">Completed missions ÷ assigned missions.</div>
            </div>
            <div className="rh-perf-value">
              {performance.completionRatePct != null ? `${Math.round(performance.completionRatePct)}%` : '—'}
            </div>
          </div>

          <div className="rh-perf-row">
            <div>
              <div className="rh-perf-title">Critical Incident Response</div>
              <div className="rh-perf-def">
                {performance.critical.count > 0
                  ? `Average response across ${performance.critical.count} critical mission${performance.critical.count > 1 ? 's' : ''}.`
                  : 'No critical missions recorded yet.'}
              </div>
            </div>
            <div className="rh-perf-value">
              {performance.critical.count > 0 ? formatDurationMin(performance.critical.avgResponseMin) : '—'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
