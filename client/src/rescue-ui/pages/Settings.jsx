import React, { useCallback, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ProfilePanel from '../components/ProfilePanel';
import NotificationSettingsPanel from '../components/NotificationSettingsPanel';
import LocationGpsPanel from '../components/LocationGpsPanel';
import EmergencyPreferencesPanel from '../components/EmergencyPreferencesPanel';
import SecurityPanel from '../components/SecurityPanel';

export default function Settings() {
  const [savedVisible, setSavedVisible] = useState(false);
  const hideTimer = useRef(null);

  // Shared "Settings updated successfully." confirmation, triggered by any
  // panel after a successful save through settingsService.
  const handleSaved = useCallback(() => {
    setSavedVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setSavedVisible(false), 2500);
  }, []);

  return (
    <>
      <h1 className="page-title">Settings</h1>
      <p className="page-sub">Manage your profile, availability, and how the app works for you.</p>

      {savedVisible && (
        <div className="status-banner success">
          <CheckCircle2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Settings updated successfully.
        </div>
      )}

      <div className="dashboard-grid">
        <div className="stack">
          <ProfilePanel />
          <LocationGpsPanel onSaved={handleSaved} />
        </div>

        <div className="stack">
          <NotificationSettingsPanel onSaved={handleSaved} />
          <EmergencyPreferencesPanel onSaved={handleSaved} />
          <SecurityPanel />
        </div>
      </div>
    </>
  );
}
