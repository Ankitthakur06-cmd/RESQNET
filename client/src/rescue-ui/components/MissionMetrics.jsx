import React from 'react';
import { Gauge, Navigation, Clock3, BarChart3 } from 'lucide-react';
import { formatDistanceKm } from '../services/geoService';
import { formatDurationMin, formatRelativeTime } from '../services/timeService';

/**
 * Presentational only — all values (distance, ETA, elapsed) are computed
 * upstream (routingService / timeService) and passed in as props. No random
 * or hardcoded numbers live in this component.
 */
export default function MissionMetrics({ route, routeLoading, sosCreatedAt, now, hasAssignment }) {
  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <BarChart3 size={15} />
          Mission Metrics
        </div>
      </div>

      {!hasAssignment ? (
        <div className="empty-state" style={{ padding: '18px 8px' }}>
          <span>No metrics — no active assignment.</span>
        </div>
      ) : (
        <div className="kpi-row">
          <div className="kpi-card">
            <div className="kpi-icon"><Gauge size={16} /></div>
            <div className="kpi-label">Distance to SOS</div>
            <div className="kpi-value">
              {routeLoading ? '…' : formatDistanceKm(route?.distanceKm)}
            </div>
            <div className="kpi-sub">{route?.source === 'osrm' ? 'Via road route' : 'Straight-line estimate'}</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon"><Navigation size={16} /></div>
            <div className="kpi-label">Estimated Arrival</div>
            <div className="kpi-value">
              {routeLoading ? '…' : formatDurationMin(route?.durationMin)}
            </div>
            <div className="kpi-sub">{route?.source === 'osrm' ? 'OSRM routing' : 'Estimated (no route data)'}</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon"><Clock3 size={16} /></div>
            <div className="kpi-label">SOS Elapsed</div>
            <div className="kpi-value">{formatRelativeTime(sosCreatedAt, now)}</div>
            <div className="kpi-sub">Since request created</div>
          </div>
        </div>
      )}
    </div>
  );
}
