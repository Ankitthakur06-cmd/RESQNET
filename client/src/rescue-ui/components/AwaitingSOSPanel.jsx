import React, { useMemo } from 'react';
import { AlertTriangle, MapPin, Clock, Navigation } from 'lucide-react';
import { SeverityChip } from './Badges';
import { haversineDistanceKm, formatDistanceKm, SEVERITY_RANK } from '../services/geoService';
import { formatRelativeTime, minutesSince } from '../services/timeService';

/**
 * Sorted by: 1) criticality, 2) time waiting (longest first), 3) distance
 * (closest first) — per spec. Distance and elapsed time are both derived
 * from real coordinates/timestamps, never invented on the frontend.
 */
export default function AwaitingSOSPanel({ team, sosList = [], loading, error, now, onSelectSOS, selectedSOSId }) {
  const sorted = useMemo(() => {
    return [...sosList]
      .map((s) => ({
        ...s,
        distanceKm: team ? haversineDistanceKm(team, s.location) : null,
        waitingMin: minutesSince(s.createdAt, now),
      }))
      .sort((a, b) => {
        const sevDiff = (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9);
        if (sevDiff !== 0) return sevDiff;
        const waitDiff = (b.waitingMin ?? 0) - (a.waitingMin ?? 0);
        if (waitDiff !== 0) return waitDiff;
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      });
  }, [sosList, team, now]);

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <AlertTriangle size={15} />
          Awaiting SOS
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading nearby SOS…</div>}
      {!loading && error && <div className="empty-state" style={{ padding: '14px 8px' }}>Unable to load pending SOS.</div>}
      {!loading && !error && sorted.length === 0 && (
        <div className="empty-state" style={{ padding: '14px 8px' }}>No pending SOS nearby.</div>
      )}

      {!loading && !error && sorted.map((s) => (
        <button
          type="button"
          className="sos-item"
          key={s.id}
          onClick={() => onSelectSOS?.(s.id)}
          aria-pressed={selectedSOSId === s.id}
          style={{
            width: '100%',
            textAlign: 'left',
            cursor: onSelectSOS ? 'pointer' : 'default',
            border: selectedSOSId === s.id ? '1px solid var(--critical-500)' : undefined,
          }}
        >
          <div className="sos-item-top">
            <span className="sos-item-type">{s.emergencyType}</span>
            <SeverityChip severity={s.severity} />
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-500)' }}>{s.id}</div>
          <div className="sos-item-meta">
            <span><MapPin size={12} /> {s.location?.address || 'Location not shared'}</span>
            <span><Navigation size={12} /> {formatDistanceKm(s.distanceKm)}</span>
            <span><Clock size={12} /> {formatRelativeTime(s.createdAt, now)}</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--critical-600)' }}>
            Click to respond
          </div>
        </button>
      ))}
    </div>
  );
}
