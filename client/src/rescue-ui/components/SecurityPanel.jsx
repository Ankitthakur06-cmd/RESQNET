import React, { useState } from 'react';
import { Lock, KeyRound } from 'lucide-react';

// Deliberately minimal per this task's scope: no authentication/password
// backend exists yet, so this section explains that rather than faking
// working password management. Swap the click handler for a real flow
// once auth is implemented.
export default function SecurityPanel() {
  const [showNotice, setShowNotice] = useState(false);

  return (
    <div className="card card-pad">
      <div className="card-header">
        <div className="card-title">
          <Lock size={15} />
          Security
        </div>
      </div>

      <div className="setting-row">
        <div>
          <div className="setting-row-label">Password</div>
          <div className="setting-row-sub">Manage the password for your responder account.</div>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => setShowNotice(true)}>
          <KeyRound size={14} />
          Change Password
        </button>
      </div>

      {showNotice && (
        <div className="status-banner info" style={{ marginTop: 12, marginBottom: 0 }}>
          Password management will be available once account authentication is implemented.
        </div>
      )}
    </div>
  );
}
