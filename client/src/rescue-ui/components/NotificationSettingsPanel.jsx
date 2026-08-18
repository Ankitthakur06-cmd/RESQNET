import React from 'react';
import { Bell } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { fetchNotificationSettings, updateNotificationSetting } from '../services/settingsService';
import Toggle from './Toggle';

const ROWS = [
  { key: 'missionAssignments', label: 'Mission Assignments' },
  { key: 'commandCenterMessages', label: 'Command Center Messages' },
  { key: 'assistanceResponses', label: 'Assistance Responses' },
];

export default function NotificationSettingsPanel({ onSaved }) {
  const { data: settings, loading, reload } = useAsync(fetchNotificationSettings, []);

  async function handleToggle(key, value) {
    await updateNotificationSetting(key, value);
    reload();
    onSaved?.();
  }

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Bell size={15} />
          Notification Settings
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading...</div>}

      {!loading && settings && (
        <div>
          {ROWS.map((row) => (
            <div className="setting-row" key={row.key}>
              <span className="setting-row-label">{row.label}</span>
              <Toggle
                checked={!!settings[row.key]}
                onChange={(val) => handleToggle(row.key, val)}
                label={row.label}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
