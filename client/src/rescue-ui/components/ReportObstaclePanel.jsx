import React, { useState } from 'react';
import { TriangleAlert, LocateFixed, MapPinned, CheckCircle2, XCircle } from 'lucide-react';
import { getCurrentPosition } from '../services/locationService';
import { submitObstacle } from '../services/dataService';

const OBSTACLE_TYPES = [
  'Road Blocked',
  'Flooded Road',
  'Fallen Tree',
  'Damaged Bridge',
  'Building Debris',
  'Traffic Congestion',
  'Accident',
  'Unsafe Route',
  'Other',
];

const EMPTY_FORM = { type: '', description: '' };

export default function ReportObstaclePanel({ onSubmitted, onSelectOnMap, selectedLocation }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [location, setLocation] = useState(null); // { lat, lng, address? }
  const [locStatus, setLocStatus] = useState('idle'); // idle | locating | denied | error
  const [submitState, setSubmitState] = useState('idle'); // idle | submitting | success | error

  const effectiveLocation = location || selectedLocation;

  async function handleUseCurrentLocation() {
    setLocStatus('locating');
    try {
      const pos = await getCurrentPosition();
      setLocation(pos);
      setLocStatus('idle');
    } catch (err) {
      setLocStatus(err && err.code === 1 ? 'denied' : 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.type || !form.description.trim() || !effectiveLocation) return;

    setSubmitState('submitting');
    try {
      const record = await submitObstacle({
        type: form.type,
        description: form.description.trim(),
        lat: effectiveLocation.lat,
        lng: effectiveLocation.lng,
        address: effectiveLocation.address,
      });
      setSubmitState('success');
      setForm(EMPTY_FORM);
      setLocation(null);
      onSubmitted?.(record);
      setTimeout(() => setSubmitState('idle'), 3000);
    } catch (err) {
      setSubmitState('error');
    }
  }

  const canSubmit = form.type && form.description.trim() && effectiveLocation && submitState !== 'submitting';

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <TriangleAlert size={15} />
          Report an Obstacle
        </div>
      </div>

      {submitState === 'submitting' && <div className="status-banner info">Submitting obstacle report…</div>}
      {submitState === 'success' && (
        <div className="status-banner success">
          <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Obstacle reported successfully.
        </div>
      )}
      {submitState === 'error' && (
        <div className="status-banner error">
          <XCircle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Unable to report obstacle. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="form-label">Obstacle Type *</label>
          <select
            className="form-select"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            required
          >
            <option value="">Select obstacle</option>
            {OBSTACLE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label className="form-label">Description *</label>
          <textarea
            className="form-textarea"
            placeholder="Describe the obstacle…"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            required
          />
        </div>

        <div className="form-row">
          <label className="form-label">Location *</label>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleUseCurrentLocation}>
              <LocateFixed size={14} />
              Use Current Location
            </button>
            <button type="button" className="btn btn-secondary" onClick={onSelectOnMap}>
              <MapPinned size={14} />
              Select on Map
            </button>
          </div>

          {locStatus === 'locating' && (
            <div className="location-capture-box">Getting your current location…</div>
          )}
          {locStatus === 'denied' && (
            <div className="location-capture-box">
              Location permission denied. Use "Select on Map" to set the obstacle location instead.
            </div>
          )}
          {locStatus === 'error' && (
            <div className="location-capture-box">
              Couldn't determine your location. Try again, or select it on the map.
            </div>
          )}
          {effectiveLocation && (
            <div className="location-capture-box">
              Location captured: {effectiveLocation.lat.toFixed(5)}, {effectiveLocation.lng.toFixed(5)}
              {effectiveLocation.address ? ` — ${effectiveLocation.address}` : ''}
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
          Report Obstacle
        </button>
      </form>
    </div>
  );
}
