import React, { useState } from 'react';
import { MapPin, LocateFixed } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { getCurrentPosition } from '../services/locationService';
import { fetchShareLocationPreference, updateShareLocationPreference } from '../services/settingsService';
import Toggle from './Toggle';

export default function LocationGpsPanel({ onSaved }) {
  const { data: shareLocation, loading: prefLoading, reload } = useAsync(fetchShareLocationPreference, []);
  const [status, setStatus] = useState('idle'); // idle | locating | ready | denied | error
  const [position, setPosition] = useState(null);

  async function handleCheckLocation() {
    setStatus('locating');
    try {
      const pos = await getCurrentPosition();
      setPosition(pos);
      setStatus('ready');
    } catch (err) {
      if (err && err.code === 1) setStatus('denied');
      else if (err && err.message === 'GEOLOCATION_UNSUPPORTED') setStatus('unsupported');
      else setStatus('error');
    }
  }

  async function handleShareToggle(value) {
    await updateShareLocationPreference(value);
    reload();
    onSaved?.();
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <MapPin size={15} />
          Location &amp; GPS
        </div>
      </div>

      <div className="setting-row">
        <div>
          <div className="setting-row-label">Share live location with Command Center</div>
          <div className="setting-row-sub">Lets dispatch see your unit's position on the operational map.</div>
        </div>
        {!prefLoading && (
          <Toggle checked={!!shareLocation} onChange={handleShareToggle} label="Share live location" />
        )}
      </div>

      <button type="button" className="btn btn-secondary" style={{ marginTop: 12 }} onClick={handleCheckLocation}>
        <LocateFixed size={14} />
        {status === 'locating' ? 'Checking location…' : 'Check Current Location'}
      </button>

      {status === 'ready' && position && (
        <div className="gps-status-box">
          Location access enabled — {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
        </div>
      )}
      {status === 'denied' && (
        <div className="gps-status-box error">
          Location permission denied. Enable location access to share your operational position.
        </div>
      )}
      {status === 'unsupported' && (
        <div className="gps-status-box error">Location services unavailable.</div>
      )}
      {status === 'error' && (
        <div className="gps-status-box warn">Couldn't determine your location. Please try again.</div>
      )}
    </div>
  );
}
