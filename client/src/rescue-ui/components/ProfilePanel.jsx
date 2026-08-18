import React from 'react';
import { User } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { fetchProfile } from '../services/settingsService';

export default function ProfilePanel() {
  const { data: profile, loading } = useAsync(fetchProfile, []);
  const initials = profile ? profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : '';

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <User size={15} />
          Profile
        </div>
      </div>

      {loading && <div className="empty-state" style={{ padding: '14px 8px' }}>Loading profile...</div>}

      {!loading && profile && (
        <>
          <div className="profile-header">
            <div className="profile-avatar-lg">{initials}</div>
            <div>
              <div className="profile-name">{profile.name}</div>
              <div className="profile-id">Responder ID: {profile.responderId}</div>
            </div>
          </div>

          <div className="assign-field-grid">
            <div>
              <div className="field-label">Role</div>
              <div className="field-value">{profile.role}</div>
            </div>
            <div>
              <div className="field-label">Rescue Unit</div>
              <div className="field-value">{profile.unitName}</div>
            </div>
            <div>
              <div className="field-label">Phone</div>
              <div className="field-value">{profile.phone}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="field-label">Email</div>
              <div className="field-value">{profile.email}</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
