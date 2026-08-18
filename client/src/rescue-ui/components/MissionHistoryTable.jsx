import React, { useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { SeverityChip, StatusChip } from './Badges';
import { getResponseMinutes } from '../services/missionStatsService';
import { formatDurationMin } from '../services/timeService';

const FILTERS = ['All', 'Completed', 'Critical', 'In Progress', 'Cancelled'];

function matchesFilter(mission, filter) {
  if (filter === 'All') return true;
  if (filter === 'Critical') return mission.severity === 'CRITICAL';
  if (filter === 'Completed') return mission.status === 'COMPLETED';
  if (filter === 'In Progress') return mission.status === 'IN_PROGRESS';
  if (filter === 'Cancelled') return mission.status === 'CANCELLED';
  return true;
}

export default function MissionHistoryTable({ missions, loading, error, onSelectMission }) {
  const [filter, setFilter] = useState('All');
  const [emergencyType, setEmergencyType] = useState('All');
  const [dateFrom, setDateFrom] = useState('');

  const emergencyTypes = useMemo(() => {
    const set = new Set((missions || []).map((m) => m.emergencyType));
    return ['All', ...Array.from(set)];
  }, [missions]);

  const filtered = useMemo(() => {
    return (missions || [])
      .filter((m) => matchesFilter(m, filter))
      .filter((m) => emergencyType === 'All' || m.emergencyType === emergencyType)
      .filter((m) => {
        if (!dateFrom) return true;
        const missionDate = new Date(m.timestamps?.sosCreatedAt);
        return missionDate >= new Date(dateFrom);
      })
      .sort((a, b) => new Date(b.timestamps?.sosCreatedAt) - new Date(a.timestamps?.sosCreatedAt));
  }, [missions, filter, emergencyType, dateFrom]);

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <ClipboardList size={15} />
          My Response History
        </div>
      </div>

      <div className="rh-filter-row">
        <div className="rh-filter-tabs">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`rh-filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="rh-filter-controls">
          <select className="form-select rh-filter-select" value={emergencyType} onChange={(e) => setEmergencyType(e.target.value)}>
            {emergencyTypes.map((t) => (
              <option key={t} value={t}>{t === 'All' ? 'All types' : t}</option>
            ))}
          </select>
          <input
            className="form-input rh-filter-date"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '18px 8px' }}>Loading response history…</div>}
      {!loading && error && <div className="empty-state" style={{ padding: '18px 8px' }}>Unable to load response history.</div>}
      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state" style={{ padding: '18px 8px' }}>No missions match these filters.</div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="rh-table-wrap">
          <table className="rh-table">
            <thead>
              <tr>
                <th>Mission</th>
                <th>Emergency</th>
                <th>Severity</th>
                <th>Location</th>
                <th>Date</th>
                <th>Response</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} onClick={() => onSelectMission(m)} className="rh-table-row">
                  <td className="rh-mission-id">{m.id}</td>
                  <td>{m.emergencyType}</td>
                  <td><SeverityChip severity={m.severity} /></td>
                  <td>{m.location?.address}</td>
                  <td>{new Date(m.timestamps?.sosCreatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
                  <td>{formatDurationMin(getResponseMinutes(m))}</td>
                  <td><StatusChip status={m.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
