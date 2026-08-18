import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Bell, AlertTriangle, MapPin, Clock, Navigation, Menu } from 'lucide-react';
import { SeverityChip } from '../components/Badges';
import { haversineDistanceKm, formatDistanceKm, SEVERITY_RANK } from '../services/geoService';
import { formatRelativeTime, minutesSince } from '../services/timeService';

export default function Topbar({ pendingSOS = [], sosLoading, sosError, team, now, onMenuClick, onSelectSOS }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const today = new Date().toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Same ordering as AwaitingSOSPanel: criticality first, then longest-waiting,
  // then closest — so the two views never disagree on what's most urgent.
  const sorted = useMemo(() => {
    return [...pendingSOS]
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
  }, [pendingSOS, team, now]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="topbar">
      <button className="hamburger-btn" onClick={onMenuClick} aria-label="Open navigation">
        <Menu size={20} />
      </button>

      <div className="search-box">
        <Search size={15} />
        <span>Search operations, units, or alerts…</span>
      </div>

      <div className="topbar-right">
        <div className="icon-btn" title={today}>
          <span style={{ fontSize: 12, fontWeight: 700 }}>{today}</span>
        </div>
        <button className="icon-btn">
          <Bell size={16} />
        </button>

        <div className="pending-sos-wrap" ref={wrapRef}>
          <button
            className="pill-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-haspopup="true"
          >
            <AlertTriangle size={15} />
            Pending SOS
            <span className="pill-badge">{pendingSOS?.length || 0}</span>
          </button>

          {open && (
            <div className="pending-sos-dropdown">
              <div className="pending-sos-dropdown-header">
                <AlertTriangle size={15} />
                Pending SOS
              </div>

              <div className="pending-sos-dropdown-list">
                {sosLoading && (
                  <div className="empty-state" style={{ padding: '14px 8px' }}>Loading nearby SOS…</div>
                )}
                {!sosLoading && sosError && (
                  <div className="empty-state" style={{ padding: '14px 8px' }}>Unable to load pending SOS.</div>
                )}
                {!sosLoading && !sosError && sorted.length === 0 && (
                  <div className="empty-state" style={{ padding: '14px 8px' }}>No pending SOS nearby.</div>
                )}
                {!sosLoading && !sosError && sorted.map((s) => (
                  <button
                    type="button"
                    className="sos-item"
                    key={s.id}
                    onClick={() => {
                      onSelectSOS?.(s.id);
                      setOpen(false);
                    }}
                    style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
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
                    <div style={{ marginTop: 7, fontSize: 12, fontWeight: 700, color: 'var(--critical-600)' }}>
                      Click to respond
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}